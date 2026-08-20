import prisma from '../utils/prisma'
import { letterService } from './letter.service'
import { emailService } from './email.service'
import { emitLetterDelivered } from './socket.service'

export class DeliveryService {
  private intervalId: NodeJS.Timeout | null = null

  start() {
    // Initialize email service
    emailService.init()

    console.log('📬 信件投递服务已启动')

    // Check every 30 seconds
    this.intervalId = setInterval(async () => {
      await this.checkPendingDeliveries()
    }, 30_000)

    // Also run immediately
    this.checkPendingDeliveries()
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
      console.log('📬 信件投递服务已停止')
    }
  }

  private async checkPendingDeliveries() {
    try {
      const pendingLetters = await letterService.getPendingDeliveries()

      for (const letter of pendingLetters) {
        try {
          // Mark as delivered in database
          await letterService.deliverLetter(letter.id)
          console.log(`✅ 信件已送达: ${letter.id} - "${letter.title}"`)

          // Emit WebSocket event for real-time notification
          emitLetterDelivered(letter)

          // Send email notification to receiver
          if (letter.receiverEmail) {
            const baseUrl = process.env.CORS_ORIGIN || 'http://localhost:5173'
            await emailService.sendLetterReceived({
              to: letter.receiverEmail,
              senderName: letter.sender?.name || '未知',
              letterTitle: letter.title,
              letterUrl: `${baseUrl}/letter/${letter.id}`
            })
          }

          // Send email notification to sender (confirm delivery)
          if (letter.sender?.email) {
            const baseUrl = process.env.CORS_ORIGIN || 'http://localhost:5173'
            const date = letter.scheduledDate
              ? new Date(letter.scheduledDate).toLocaleString('zh-CN')
              : '未知时间'
            await emailService.sendLetterScheduled({
              to: letter.sender.email,
              letterTitle: letter.title,
              scheduledDate: date
            })
          }
        } catch (error) {
          console.error(`❌ 投递失败: ${letter.id}`, error)
        }
      }

      if (pendingLetters.length > 0) {
        console.log(`📬 本轮投递完成: ${pendingLetters.length} 封信件已送达，邮件通知已发送`)
      }
    } catch (error) {
      console.error('❌ 投递检查失败:', error)
    }
  }
}

export const deliveryService = new DeliveryService()