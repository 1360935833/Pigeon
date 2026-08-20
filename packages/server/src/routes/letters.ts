import { Router } from 'express'
import { letterController } from '../controllers/letter.controller'
import { authenticate } from '../middleware/auth.middleware'
import { validate } from '../middleware/validate.middleware'
import { createLetterSchema } from '../utils/validation'

const router = Router()

router.get('/random', (req, res, next) => letterController.randomPublic(req, res, next))
router.get('/sent', authenticate, (req, res, next) => letterController.listSent(req, res, next))
router.get('/inbox', authenticate, (req, res, next) => letterController.listInbox(req, res, next))
router.get('/', authenticate, (req, res, next) => letterController.list(req, res, next))
router.post('/', authenticate, validate(createLetterSchema), (req, res, next) => letterController.create(req, res, next))
router.get('/unlock/:unlockKey', (req, res, next) => letterController.unlock(req, res, next))
router.get('/:id', authenticate, (req, res, next) => letterController.getById(req, res, next))
router.delete('/:id', authenticate, (req, res, next) => letterController.delete(req, res, next))

export default router