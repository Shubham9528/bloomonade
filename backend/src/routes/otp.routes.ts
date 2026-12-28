import { Router } from 'express'
import { z } from 'zod'
import { OTPController } from '../controllers/otp.controller'
import { validate } from '../middleware/validation.middleware'

const router = Router()

const sendOTPSchema = z.object({
  email: z.string().email('Invalid email address'),
})

const verifyOTPSchema = z.object({
  email: z.string().email('Invalid email address'),
  otp: z.string().length(6, 'OTP must be 6 digits'),
})

router.post(
  '/send-otp',
  validate({ body: sendOTPSchema }),
  OTPController.sendOTP,
)

router.post(
  '/verify-otp',
  validate({ body: verifyOTPSchema }),
  OTPController.verifyOTP,
)

export default router
