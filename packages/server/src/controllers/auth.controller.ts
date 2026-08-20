import { Request, Response, NextFunction } from 'express'
import { authService } from '../services/auth.service'

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.register(req.body)
      res.status(201).json({
        success: true,
        data: result,
        message: '注册成功 🎉'
      })
    } catch (error) {
      next(error)
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.login(req.body)
      res.json({
        success: true,
        data: result,
        message: '登录成功 🕊️'
      })
    } catch (error) {
      next(error)
    }
  }

  async refreshToken(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = req.body
      const tokens = await authService.refreshToken(refreshToken)
      res.json({
        success: true,
        data: tokens
      })
    } catch (error) {
      next(error)
    }
  }

  async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const profile = await authService.getProfile(req.user!.userId)
      res.json({
        success: true,
        data: profile
      })
    } catch (error) {
      next(error)
    }
  }

  async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const profile = await authService.updateProfile(req.user!.userId, req.body)
      res.json({
        success: true,
        data: profile,
        message: '个人信息已更新'
      })
    } catch (error) {
      next(error)
    }
  }

  async verifyEmail(req: Request, res: Response, next: NextFunction) {
    try {
      const { token } = req.params as { token: string }
      const result = await authService.verifyEmail(token)
      res.json({
        success: true,
        data: result,
        message: '邮箱验证成功 🎉'
      })
    } catch (error) {
      next(error)
    }
  }

  async resendVerification(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.resendVerification(req.user!.userId)
      res.json({
        success: true,
        data: result,
        message: '验证邮件已发送'
      })
    } catch (error) {
      next(error)
    }
  }
}

export const authController = new AuthController()