import type { Request, Response, NextFunction } from 'express'
import { asyncHandler } from '../middleware/error.handler'
import { OTPService } from '../services/otp.service'

export class OTPController {
  static sendOTP = asyncHandler(async (req: Request, res: Response) => {
    const { email } = req.body
    if (!email || typeof email !== 'string') {
      res.status(400).json({ status: 'error', message: 'Email is required' })
      return
    }

    const result = await OTPService.sendOTP(email)
    res.json({ status: 'success', message: result.message, data: { maskedEmail: result.maskedEmail } })
  })

  static verifyOTP = asyncHandler(async (req: Request, res: Response) => {
    const { email, otp } = req.body
    if (!email || !otp) {
      res.status(400).json({ status: 'error', message: 'Email and OTP are required' })
      return
    }

    const result = await OTPService.verifyOTP(email, otp)
    res.json({
      status: 'success',
      message: 'OTP verified successfully',
      data: { verified: result.verified, token: result.token },
    })
  })
}
