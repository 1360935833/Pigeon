import { Router } from 'express'
import { journeyController } from '../controllers/journey.controller'
import { authenticate } from '../middleware/auth.middleware'

const router = Router()

router.get('/', authenticate, (req, res, next) => journeyController.listActive(req, res, next))
router.get('/:id', authenticate, (req, res, next) => journeyController.getById(req, res, next))
router.patch('/:id/progress', authenticate, (req, res, next) => journeyController.updateProgress(req, res, next))

export default router