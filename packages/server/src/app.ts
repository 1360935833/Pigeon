import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import http from 'http'
import { errorHandler, notFoundHandler } from './middleware/error.middleware'
import authRoutes from './routes/auth'
import letterRoutes from './routes/letters'
import journeyRoutes from './routes/journeys'
import { deliveryService } from './services/delivery.service'
import { initSocketServer } from './services/socket.service'
import { emailService } from './services/email.service'

const app = express()
const PORT = process.env.PORT || 3001

// Create HTTP server for both Express and Socket.IO
const httpServer = http.createServer(app)

// Initialize Socket.IO
initSocketServer(httpServer)

// Security
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}))

// CORS
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}))

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: {
    success: false,
    error: '请求过于频繁，请稍后重试'
  }
})
app.use('/api/', limiter)

// Body parsing
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// API Routes
app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/letters', letterRoutes)
app.use('/api/v1/journeys', journeyRoutes)

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: '1.0.0'
    }
  })
})

// Error handling
app.use(notFoundHandler)
app.use(errorHandler)

// Initialize services
emailService.init()
deliveryService.start()

httpServer.listen(PORT, () => {
  console.log(`
  🕊️ 时空信鸽 API 服务已启动
  ─────────────────────────
  📡 地址: http://localhost:${PORT}
  📋 状态: http://localhost:${PORT}/api/health
  📚 API: http://localhost:${PORT}/api/v1
  ─────────────────────────
  `)
})

export default app