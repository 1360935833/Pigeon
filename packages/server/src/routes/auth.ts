import { Router } from 'express'
import { authController } from '../controllers/auth.controller'
import { authenticate } from '../middleware/auth.middleware'
import { validate } from '../middleware/validate.middleware'
import { registerSchema, loginSchema, refreshTokenSchema, updateProfileSchema } from '../utils/validation'

const router = Router()

router.post('/register', validate(registerSchema), (req, res, next) => authController.register(req, res, next))
router.post('/login', validate(loginSchema), (req, res, next) => authController.login(req, res, next))
router.post('/refresh', validate(refreshTokenSchema), (req, res, next) => authController.refreshToken(req, res, next))
router.get('/me', authenticate, (req, res, next) => authController.getProfile(req, res, next))
router.patch('/profile', authenticate, validate(updateProfileSchema), (req, res, next) => authController.updateProfile(req, res, next))
router.get('/verify-email/:token', (req, res, next) => authController.verifyEmail(req, res, next))
router.post('/resend-verification', authenticate, (req, res, next) => authController.resendVerification(req, res, next))

export default router