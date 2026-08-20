import prisma from '../utils/prisma'
import { AppError } from '../middleware/error.middleware'
import { CreateLetterInput } from '../types'
import { emitLetterRead } from './socket.service'

function generateId(): string {
  return crypto.randomUUID()
}

export class LetterService {
  async createLetter(senderId: string, input: CreateLetterInput) {
    const scheduledDate = new Date(input.scheduledDate)

    if (scheduledDate <= new Date()) {
      throw new AppError('送达时间必须是将来的时间', 400)
    }

    // Generate unlock key for non-registered recipients
    const unlockKey = input.unlockKey || generateId().slice(0, 8)

    // Find receiver if they are a registered user
    let receiverId: string | null = null
    if (input.receiverEmail) {
      const receiver = await prisma.user.findUnique({
        where: { email: input.receiverEmail }
      })
      if (receiver) {
        receiverId = receiver.id
      }
    }

    const letter = await prisma.letter.create({
      data: {
        title: input.title,
        content: input.content,
        scheduledDate,
        senderId,
        receiverId,
        receiverEmail: input.receiverEmail,
        receiverName: input.receiverName,
        mood: input.mood,
        isPublic: input.isPublic || false,
        unlockKey,
        status: 'PENDING',
        journey: {
          create: {
            departureDate: new Date(),
            status: 'FLYING',
            pathData: {
              waypoints: [],
              currentPosition: { x: 0, y: 0 },
              progress: 0
            }
          }
        }
      },
      include: {
        journey: true
      }
    })

    return letter
  }

  async getLetters(userId: string, filter?: string) {
    const where: any = {
      OR: [
        { senderId: userId },
        // Receiver can only see delivered letters (pigeon hasn't arrived yet)
        { receiverId: userId, status: { in: ['DELIVERED', 'READ'] } }
      ]
    }

    if (filter && filter !== 'all') {
      where.status = filter.toUpperCase()
    }

    const letters = await prisma.letter.findMany({
      where,
      include: {
        sender: {
          select: { id: true, name: true, avatar: true }
        },
        receiver: {
          select: { id: true, name: true, avatar: true }
        },
        journey: {
          select: { status: true, departureDate: true, arrivalDate: true, message: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return letters
  }

  async getLetterById(letterId: string, userId: string) {
    const letter = await prisma.letter.findUnique({
      where: { id: letterId },
      include: {
        sender: {
          select: { id: true, name: true, email: true, avatar: true }
        },
        receiver: {
          select: { id: true, name: true, email: true, avatar: true }
        },
        journey: true
      }
    })

    if (!letter) {
      throw new AppError('信件不存在', 404)
    }

    // Check if user has access
    if (letter.senderId !== userId && letter.receiverId !== userId) {
      throw new AppError('无权访问此信件', 403)
    }

    // Receiver cannot open letter before it's delivered
    if (letter.receiverId === userId && (letter.status === 'PENDING' || letter.status === 'FLYING')) {
      throw new AppError('🕊️ 信鸽还在路上，这封信尚未送达，请耐心等待', 403)
    }

    // Mark as read when receiver opens it
    if (letter.receiverId === userId && !letter.isRead) {
      await prisma.letter.update({
        where: { id: letterId },
        data: {
          isRead: true,
          status: 'READ'
        }
      })
      // Also update journey
      await prisma.pigeonJourney.update({
        where: { letterId },
        data: { status: 'ARRIVED', arrivalDate: new Date() }
      })

      // Emit WebSocket event to notify sender
      const updatedLetter = await prisma.letter.findUnique({
        where: { id: letterId },
        include: {
          sender: { select: { id: true, name: true } },
          receiver: { select: { id: true, name: true } }
        }
      })
      if (updatedLetter) {
        emitLetterRead(updatedLetter)
      }
    }

    return letter
  }

  async getLetterByUnlockKey(unlockKey: string) {
    const letter = await prisma.letter.findFirst({
      where: { unlockKey },
      include: {
        sender: {
          select: { id: true, name: true, avatar: true }
        },
        journey: true
      }
    })

    if (!letter) {
      throw new AppError('信件不存在或密钥无效', 404)
    }

    if (letter.status === 'PENDING') {
      throw new AppError('这封信还在岁月长河中飞行，尚未到达', 403)
    }

    return letter
  }

  async deleteLetter(letterId: string, userId: string) {
    const letter = await prisma.letter.findUnique({
      where: { id: letterId }
    })

    if (!letter) {
      throw new AppError('信件不存在', 404)
    }

    if (letter.senderId !== userId) {
      throw new AppError('只能删除自己发送的信件', 403)
    }

    if (letter.status !== 'PENDING') {
      throw new AppError('信件已发出，无法撤回', 400)
    }

    await prisma.letter.delete({
      where: { id: letterId }
    })

    return { message: '信件已撤回' }
  }

  async getPendingDeliveries() {
    const now = new Date()
    return prisma.letter.findMany({
      where: {
        status: 'PENDING',
        scheduledDate: { lte: now }
      },
      include: {
        sender: {
          select: { id: true, name: true, email: true }
        },
        receiver: {
          select: { id: true, name: true, email: true }
        }
      }
    })
  }

  async deliverLetter(letterId: string) {
    const letter = await prisma.letter.update({
      where: { id: letterId },
      data: {
        status: 'DELIVERED',
        deliveredAt: new Date()
      },
      include: {
        journey: true
      }
    })

    // Update journey
    await prisma.pigeonJourney.update({
      where: { letterId },
      data: {
        status: 'ARRIVED',
        arrivalDate: new Date(),
        message: '信鸽已抵达目的地，信件已送达 ✉️'
      }
    })

    return letter
  }

  async getRandomPublicLetter() {
    const count = await prisma.letter.count({
      where: { isPublic: true, status: 'DELIVERED' }
    })

    if (count === 0) {
      return null
    }

    const skip = Math.floor(Math.random() * count)
    const letter = await prisma.letter.findFirst({
      where: { isPublic: true, status: 'DELIVERED' },
      skip,
      select: {
        id: true,
        title: true,
        content: true,
        mood: true,
        createdAt: true,
        sender: {
          select: { name: true }
        }
      }
    })

    return letter
  }

  async getIncomingCount(userId: string) {
    const count = await prisma.letter.count({
      where: {
        receiverId: userId,
        status: { in: ['PENDING', 'FLYING'] }
      }
    })
    return count
  }

  async getSentLetters(userId: string, filter?: string) {
    const where: any = {
      senderId: userId
    }

    if (filter && filter !== 'all') {
      where.status = filter.toUpperCase()
    }

    const letters = await prisma.letter.findMany({
      where,
      include: {
        receiver: {
          select: { id: true, name: true, avatar: true }
        },
        journey: {
          select: { status: true, departureDate: true, arrivalDate: true, message: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return letters
  }

  async getInboxLetters(userId: string, filter?: string) {
    const where: any = {
      receiverId: userId,
      status: { in: ['DELIVERED', 'READ'] }
    }

    if (filter && filter !== 'all') {
      where.status = filter.toUpperCase()
    }

    const letters = await prisma.letter.findMany({
      where,
      include: {
        sender: {
          select: { id: true, name: true, avatar: true }
        },
        journey: {
          select: { status: true, departureDate: true, arrivalDate: true, message: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return letters
  }
}

export const letterService = new LetterService()