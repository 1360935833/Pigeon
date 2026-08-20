import { Server as SocketIOServer } from 'socket.io'
import { Server as HTTPServer } from 'http'
import jwt from 'jsonwebtoken'

let io: SocketIOServer | null = null

export function initSocketServer(httpServer: HTTPServer) {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
      credentials: true
    }
  })

  // Auth middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.query.token
    if (!token) {
      return next(new Error('未提供认证令牌'))
    }
    try {
      const decoded = jwt.verify(token as string, process.env.JWT_SECRET || 'secret') as any
      ;(socket as any).userId = decoded.userId
      next()
    } catch (err) {
      next(new Error('认证令牌无效'))
    }
  })

  io.on('connection', (socket) => {
    const userId = (socket as any).userId
    console.log(`🟢 WebSocket 用户已连接: ${userId?.slice(0, 8)}...`)

    // Join user to their personal room
    if (userId) {
      socket.join(`user:${userId}`)
    }

    socket.on('disconnect', () => {
      console.log(`🔴 WebSocket 用户已断开: ${userId?.slice(0, 8)}...`)
    })
  })

  console.log('🕊️ WebSocket 服务已启动')
  return io
}

export function getIO(): SocketIOServer {
  if (!io) {
    throw new Error('Socket.IO 尚未初始化')
  }
  return io
}

// Helper to emit letter events
export function emitLetterDelivered(letter: any) {
  if (!io) return
  // Notify sender
  io.to(`user:${letter.senderId}`).emit('letter:delivered', {
    letterId: letter.id,
    title: letter.title,
    receiverName: letter.receiver?.name || letter.receiverName || '未知',
    deliveredAt: letter.deliveredAt
  })
  // Notify receiver
  if (letter.receiverId) {
    io.to(`user:${letter.receiverId}`).emit('letter:received', {
      letterId: letter.id,
      title: letter.title,
      senderName: letter.sender?.name || '未知',
      scheduledDate: letter.scheduledDate
    })
  }
}

export function emitLetterRead(letter: any) {
  if (!io) return
  // Notify sender that their letter was read
  io.to(`user:${letter.senderId}`).emit('letter:read', {
    letterId: letter.id,
    title: letter.title,
    receiverName: letter.receiver?.name || letter.receiverName || '未知',
    readAt: new Date().toISOString()
  })
}