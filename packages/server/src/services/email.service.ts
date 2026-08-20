import nodemailer from 'nodemailer'

interface EmailOptions {
  to: string
  subject: string
  text: string
  html: string
}

class EmailService {
  private transporter: nodemailer.Transporter | null = null
  private fromName: string = '时空信鸽'
  private fromEmail: string = ''

  init() {
    const host = process.env.SMTP_HOST
    const port = parseInt(process.env.SMTP_PORT || '465')
    const user = process.env.SMTP_USER
    const pass = process.env.SMTP_PASS

    if (!host || !user || !pass) {
      console.log('📧 SMTP 未配置，邮件通知功能已跳过')
      return false
    }

    this.fromEmail = user
    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass }
    })

    console.log(`📧 邮件服务已配置 (${user})`)
    return true
  }

  async sendLetterReceived(options: {
    to: string
    senderName: string
    letterTitle: string
    letterUrl: string
  }) {
    if (!this.transporter) return

    const html = `
      <div style="font-family: 'Noto Serif SC', 'Georgia', serif; max-width: 600px; margin: 0 auto; padding: 40px; background: linear-gradient(135deg, #1a0a2e 0%, #1a1a4e 100%); border-radius: 12px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <div style="font-size: 48px; margin-bottom: 10px;">🕊️</div>
          <h1 style="color: #C9A84C; font-size: 24px; margin: 0;">你收到了一封时空信</h1>
        </div>

        <div style="background: rgba(245, 230, 211, 0.95); border-radius: 8px; padding: 30px;">
          <p style="color: #2C1810; font-size: 16px; line-height: 1.8;">
            <strong>${options.senderName}</strong> 通过时空信鸽给你寄来了一封信 ✉️
          </p>

          <div style="border-left: 3px solid #C9A84C; padding-left: 16px; margin: 20px 0;">
            <p style="color: #8B6914; font-style: italic; margin: 0;">「${options.letterTitle}」</p>
          </div>

          <div style="text-align: center; margin-top: 30px;">
            <a href="${options.letterUrl}"
               style="display: inline-block; padding: 12px 32px; background: #C9A84C; color: #1a0a2e; text-decoration: none; border-radius: 6px; font-size: 16px; font-weight: bold;">
              开启信件 →
            </a>
          </div>

          <p style="color: #8B6914; font-size: 12px; text-align: center; margin-top: 20px;">
            穿越岁月长河，这封信来到了你手中
          </p>
        </div>

        <p style="color: rgba(245, 230, 211, 0.4); font-size: 11px; text-align: center; margin-top: 20px;">
          时空信鸽 · 把信送到该送到的人手中
        </p>
      </div>
    `

    return this.send({
      to: options.to,
      subject: `🕊️ ${options.senderName} 通过时空信鸽给你寄了一封信「${options.letterTitle}」`,
      text: `${options.senderName} 通过时空信鸽给你寄了一封信「${options.letterTitle}」\n\n打开查看: ${options.letterUrl}`,
      html
    })
  }

  async sendVerificationEmail(options: {
    to: string
    userName: string
    verifyUrl: string
  }) {
    if (!this.transporter) return

    const html = `
      <div style="font-family: 'Noto Serif SC', 'Georgia', serif; max-width: 600px; margin: 0 auto; padding: 40px; background: linear-gradient(135deg, #1a0a2e 0%, #1a1a4e 100%); border-radius: 12px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <div style="font-size: 48px; margin-bottom: 10px;">🕊️</div>
          <h1 style="color: #C9A84C; font-size: 24px; margin: 0;">欢迎来到时空信鸽</h1>
        </div>

        <div style="background: rgba(245, 230, 211, 0.95); border-radius: 8px; padding: 30px;">
          <p style="color: #2C1810; font-size: 16px; line-height: 1.8;">
            你好，<strong>${options.userName}</strong>！
          </p>
          <p style="color: #2C1810; font-size: 16px; line-height: 1.8;">
            请点击下方按钮验证你的邮箱地址，开启时空信鸽之旅 🕊️
          </p>

          <div style="text-align: center; margin-top: 30px;">
            <a href="${options.verifyUrl}"
               style="display: inline-block; padding: 12px 32px; background: #C9A84C; color: #1a0a2e; text-decoration: none; border-radius: 6px; font-size: 16px; font-weight: bold;">
              验证邮箱 →
            </a>
          </div>

          <p style="color: #8B6914; font-size: 12px; text-align: center; margin-top: 20px;">
            此链接 24 小时内有效
          </p>
        </div>

        <p style="color: rgba(245, 230, 211, 0.4); font-size: 11px; text-align: center; margin-top: 20px;">
          如果你没有注册时空信鸽，请忽略此邮件
        </p>
      </div>
    `

    return this.send({
      to: options.to,
      subject: '🕊️ 验证你的邮箱 — 时空信鸽',
      text: `欢迎来到时空信鸽，${options.userName}！请验证你的邮箱: ${options.verifyUrl}`,
      html
    })
  }

  async sendLetterScheduled(options: {
    to: string
    letterTitle: string
    scheduledDate: string
  }) {
    if (!this.transporter) return

    const html = `
      <div style="font-family: 'Noto Serif SC', 'Georgia', serif; max-width: 600px; margin: 0 auto; padding: 40px; background: linear-gradient(135deg, #1a0a2e 0%, #1a1a4e 100%); border-radius: 12px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <div style="font-size: 48px; margin-bottom: 10px;">🕊️</div>
          <h1 style="color: #C9A84C; font-size: 24px; margin: 0;">信鸽已起飞</h1>
        </div>

        <div style="background: rgba(245, 230, 211, 0.95); border-radius: 8px; padding: 30px;">
          <p style="color: #2C1810; font-size: 16px; line-height: 1.8;">
            你的信「<strong>${options.letterTitle}</strong>」已由信鸽衔起，飞入岁月长河 🕊️
          </p>
          <p style="color: #8B6914; font-size: 14px;">
            预计送达时间：${options.scheduledDate}
          </p>
        </div>
      </div>
    `

    return this.send({
      to: options.to,
      subject: `🕊️ 信已起飞 — 「${options.letterTitle}」将于 ${options.scheduledDate} 送达`,
      text: `你的信「${options.letterTitle}」已由信鸽衔起，飞入岁月长河。预计送达时间：${options.scheduledDate}`,
      html
    })
  }

  private async send(options: EmailOptions) {
    if (!this.transporter) {
      console.log('📧 邮件未发送（SMTP 未配置）')
      return
    }

    try {
      await this.transporter.sendMail({
        from: `"${this.fromName}" <${this.fromEmail}>`,
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html
      })
      console.log(`📧 邮件已发送至 ${options.to}`)
    } catch (error) {
      console.error(`📧 邮件发送失败:`, error)
    }
  }
}

export const emailService = new EmailService()