import { Request, Response, NextFunction } from 'express'
import { letterService } from '../services/letter.service'

export class LetterController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const letter = await letterService.createLetter(req.user!.userId, req.body)
      res.status(201).json({
        success: true,
        data: letter,
        message: '🕊️ 信鸽已起飞！它将穿越岁月长河，带着你的心意飞向未来'
      })
    } catch (error) {
      next(error)
    }
  }

  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const filter = req.query.filter as string | undefined
      const letters = await letterService.getLetters(req.user!.userId, filter)
      const incomingCount = await letterService.getIncomingCount(req.user!.userId)
      res.json({
        success: true,
        data: { letters, incomingCount }
      })
    } catch (error) {
      next(error)
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const letter = await letterService.getLetterById(req.params.id as string, req.user!.userId)
      res.json({
        success: true,
        data: letter
      })
    } catch (error) {
      next(error)
    }
  }

  async unlock(req: Request, res: Response, next: NextFunction) {
    try {
      const unlockKey = req.params.unlockKey as string
      const letter = await letterService.getLetterByUnlockKey(unlockKey)
      res.json({
        success: true,
        data: letter
      })
    } catch (error) {
      next(error)
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await letterService.deleteLetter(req.params.id as string, req.user!.userId)
      res.json({
        success: true,
        data: result
      })
    } catch (error) {
      next(error)
    }
  }

  async randomPublic(req: Request, res: Response, next: NextFunction) {
    try {
      const letter = await letterService.getRandomPublicLetter()
      res.json({
        success: true,
        data: letter
      })
    } catch (error) {
      next(error)
    }
  }

  async listSent(req: Request, res: Response, next: NextFunction) {
    try {
      const filter = req.query.filter as string | undefined
      const letters = await letterService.getSentLetters(req.user!.userId, filter)
      res.json({
        success: true,
        data: letters
      })
    } catch (error) {
      next(error)
    }
  }

  async listInbox(req: Request, res: Response, next: NextFunction) {
    try {
      const filter = req.query.filter as string | undefined
      const letters = await letterService.getInboxLetters(req.user!.userId, filter)
      res.json({
        success: true,
        data: letters
      })
    } catch (error) {
      next(error)
    }
  }
}

export const letterController = new LetterController()