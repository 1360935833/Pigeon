import prisma from '../utils/prisma'
import { AppError } from '../middleware/error.middleware'

export class JourneyService {
  async getActiveJourneys(userId: string) {
    const journeys = await prisma.pigeonJourney.findMany({
      where: {
        letter: {
          OR: [
            { senderId: userId },
            { receiverId: userId }
          ]
        }
      },
      include: {
        letter: {
          select: {
            id: true,
            title: true,
            status: true,
            scheduledDate: true,
            senderId: true,
            receiverId: true,
            sender: { select: { name: true } },
            receiver: { select: { name: true } }
          }
        }
      },
      orderBy: { departureDate: 'desc' }
    })

    return journeys
  }

  async getJourneyById(journeyId: string, userId: string) {
    const journey = await prisma.pigeonJourney.findUnique({
      where: { id: journeyId },
      include: {
        letter: {
          select: {
            id: true,
            title: true,
            status: true,
            scheduledDate: true,
            deliveredAt: true,
            senderId: true,
            receiverId: true,
            mood: true,
            sender: { select: { id: true, name: true, avatar: true } },
            receiver: { select: { id: true, name: true, avatar: true } }
          }
        }
      }
    })

    if (!journey) {
      throw new AppError('旅程不存在', 404)
    }

    // Check access
    const letter = journey.letter
    if (letter.senderId !== userId && letter.receiverId !== userId) {
      throw new AppError('无权查看此旅程', 403)
    }

    return journey
  }

  async updateJourneyProgress(journeyId: string, progress: number, position: { x: number; y: number }) {
    const journey = await prisma.pigeonJourney.findUnique({
      where: { id: journeyId }
    })

    if (!journey) {
      throw new AppError('旅程不存在', 404)
    }

    const currentPath = (journey.pathData as any) || { waypoints: [], currentPosition: { x: 0, y: 0 }, progress: 0 }
    currentPath.waypoints.push(position)
    currentPath.currentPosition = position
    currentPath.progress = progress

    // Generate poetic messages based on progress
    let message: string | undefined
    if (progress >= 0.25 && progress < 0.3) {
      message = '🕊️ 信鸽飞过春天的田野，油菜花开得正盛'
    } else if (progress >= 0.5 && progress < 0.55) {
      message = '🌊 信鸽掠过夏日的河流，水面映着夕阳'
    } else if (progress >= 0.75 && progress < 0.8) {
      message = '🍂 信鸽穿过秋天的树林，枫叶如信笺般飘落'
    } else if (progress >= 0.95) {
      message = '❄️ 信鸽顶着冬日的风雪，目的地就在前方'
    }

    await prisma.pigeonJourney.update({
      where: { id: journeyId },
      data: {
        pathData: currentPath,
        ...(message ? { message } : {})
      }
    })

    return { progress, position, message }
  }
}

export const journeyService = new JourneyService()