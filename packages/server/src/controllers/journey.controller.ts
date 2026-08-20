import { Request, Response, NextFunction } from 'express'
import { journeyService } from '../services/journey.service'

export class JourneyController {
  async listActive(req: Request, res: Response, next: NextFunction) {
    try {
      const journeys = await journeyService.getActiveJourneys(req.user!.userId)
      res.json({
        success: true,
        data: journeys
      })
    } catch (error) {
      next(error)
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const journey = await journeyService.getJourneyById(req.params.id as string, req.user!.userId)
      res.json({
        success: true,
        data: journey
      })
    } catch (error) {
      next(error)
    }
  }

  async updateProgress(req: Request, res: Response, next: NextFunction) {
    try {
      const { progress, position } = req.body
      const result = await journeyService.updateJourneyProgress(req.params.id as string, progress, position)
      res.json({
        success: true,
        data: result
      })
    } catch (error) {
      next(error)
    }
  }
}

export const journeyController = new JourneyController()