import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import prisma from '../utils/prisma'
import { AppError } from '../middleware/error.middleware'
import { RegisterInput, LoginInput, JwtPayload } from '../types'
import { emailService } from './email.service'

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production'
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key-change-in-production'
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '30d'

export class AuthService {
  async register(input: RegisterInput) {
    const existing = await prisma.user.findUnique({
      where: { email: input.email }
    })

    if (existing) {
      throw new AppError('该邮箱已被注册', 409)
    }

    const hashedPassword = await bcrypt.hash(input.password, 12)

    // Generate email verification token
    const verifyToken = crypto.randomBytes(32).toString('hex')
    const verifyTokenExp = new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours

    const user = await prisma.user.create({
      data: {
        email: input.email,
        name: input.name,
        password: hashedPassword,
        verifyToken,
        verifyTokenExp
      }
    })

    const tokens = this.generateTokens({ userId: user.id, email: user.email })

    // Send verification email (async, don't block registration)
    const baseUrl = process.env.CORS_ORIGIN || 'http://localhost:5173'
    emailService.sendVerificationEmail({
      to: user.email,
      userName: user.name,
      verifyUrl: `${baseUrl}/verify-email/${verifyToken}`
    })

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        emailVerified: false
      },
      ...tokens
    }
  }

  async login(input: LoginInput) {
    const user = await prisma.user.findUnique({
      where: { email: input.email }
    })

    if (!user) {
      throw new AppError('邮箱或密码错误', 401)
    }

    const isValid = await bcrypt.compare(input.password, user.password)
    if (!isValid) {
      throw new AppError('邮箱或密码错误', 401)
    }

    const tokens = this.generateTokens({ userId: user.id, email: user.email })

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        emailVerified: user.emailVerified
      },
      ...tokens
    }
  }

  async verifyEmail(token: string) {
    const user = await prisma.user.findFirst({
      where: {
        verifyToken: token,
        verifyTokenExp: { gte: new Date() }
      }
    })

    if (!user) {
      throw new AppError('验证链接无效或已过期', 400)
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        verifyToken: null,
        verifyTokenExp: null
      }
    })

    return { message: '邮箱验证成功 🎉' }
  }

  async resendVerification(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId }
    })

    if (!user) {
      throw new AppError('用户不存在', 404)
    }

    if (user.emailVerified) {
      throw new AppError('邮箱已验证', 400)
    }

    // Generate new token
    const verifyToken = crypto.randomBytes(32).toString('hex')
    const verifyTokenExp = new Date(Date.now() + 24 * 60 * 60 * 1000)

    await prisma.user.update({
      where: { id: userId },
      data: { verifyToken, verifyTokenExp }
    })

    const baseUrl = process.env.CORS_ORIGIN || 'http://localhost:5173'
    emailService.sendVerificationEmail({
      to: user.email,
      userName: user.name,
      verifyUrl: `${baseUrl}/verify-email/${verifyToken}`
    })

    return { message: '验证邮件已发送' }
  }

  async refreshToken(refreshToken: string) {
    try {
      const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as JwtPayload
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId }
      })

      if (!user) {
        throw new AppError('用户不存在', 404)
      }

      const tokens = this.generateTokens({ userId: user.id, email: user.email })
      return tokens
    } catch (error) {
      if (error instanceof AppError) throw error
      throw new AppError('刷新令牌无效或已过期', 401)
    }
  }

  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        emailVerified: true,
        createdAt: true,
        _count: {
          select: {
            sentLetters: true,
            receivedLetters: true
          }
        }
      }
    })

    if (!user) {
      throw new AppError('用户不存在', 404)
    }

    return user
  }

  async updateProfile(userId: string, data: { name?: string; avatar?: string }) {
    const user = await prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true
      }
    })

    return user
  }

  private generateTokens(payload: JwtPayload) {
    const accessToken = jwt.sign(payload, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN as any
    })

    const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, {
      expiresIn: JWT_REFRESH_EXPIRES_IN as any
    })

    return { accessToken, refreshToken }
  }
}

export const authService = new AuthService()