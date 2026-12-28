import { getRedis } from '../config/redis'
import { hashOTP, compareOTP } from '../utils/auth'

const OTP_TTL_SECONDS = 600 // 10 minutes
const OTP_MAX_SENDS = 3 // max 3 sends per TTL window per email

export interface SendOTPResult {
  message: string
  maskedEmail: string
  // In development, the OTP is logged to console for testing
  otp?: string // only set in development
}

export interface VerifyOTPResult {
  verified: boolean
  token: string // 'otp_verified:{email}' — short-lived verification flag
}

export class OTPService {
  static async sendOTP(email: string): Promise<SendOTPResult> {
    const redis = getRedis()
    const normalizedEmail = email.toLowerCase().trim()
    const attemptsKey = `otp_attempts:${normalizedEmail}`
    const otpKey = `otp:${normalizedEmail}`

    // Rate limit: max 3 sends per 10 min per email
    const attempts = await redis.incr(attemptsKey)
    if (attempts === 1) {
      await redis.expire(attemptsKey, OTP_TTL_SECONDS)
    }
    if (attempts > OTP_MAX_SENDS) {
      const ttl = await redis.ttl(attemptsKey)
      throw new Error(
        `OTP rate limit exceeded. Max ${OTP_MAX_SENDS} sends per 10 minutes. Try again in ${ttl} seconds.`,
      )
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString()

    // Hash OTP before storing (never store plaintext)
    const otpHash = await hashOTP(otp)
    await redis.set(otpKey, otpHash, 'EX', OTP_TTL_SECONDS)

    // In development, log OTP to console for testing
    if (process.env.NODE_ENV === 'development') {
      // eslint-disable-next-line no-console
      console.log(`[OTP DEV] Email: ${normalizedEmail} | OTP: ${otp}`)
    }

    // TODO: Send OTP via email provider (Resend / SendGrid / Nodemailer + SMTP)
    // Provider TBD — integrate here

    const maskedEmail = normalizedEmail.replace(/^(.)(.*)(@.*)$/, '$1***$3')

    return {
      message: 'OTP sent successfully',
      maskedEmail,
      ...(process.env.NODE_ENV === 'development' ? { otp } : {}),
    }
  }

  static async verifyOTP(email: string, otp: string): Promise<VerifyOTPResult> {
    const redis = getRedis()
    const normalizedEmail = email.toLowerCase().trim()
    const otpKey = `otp:${normalizedEmail}`
    const verifiedKey = `otp_verified:${normalizedEmail}`

    const storedHash = await redis.get(otpKey)
    if (!storedHash) {
      throw new Error('OTP expired or not found. Please request a new OTP.')
    }

    const isValid = await compareOTP(otp, storedHash)
    if (!isValid) {
      throw new Error('Invalid OTP. Please try again.')
    }

    // Consume OTP (delete after single use)
    await redis.del(otpKey)

    // Set verification flag valid for 10 minutes
    await redis.set(verifiedKey, '1', 'EX', OTP_TTL_SECONDS)

    return {
      verified: true,
      token: verifiedKey,
    }
  }

  static async verifyOTPToken(email: string, token: string): Promise<boolean> {
    const redis = getRedis()
    const normalizedEmail = email.toLowerCase().trim()
    const verifiedKey = `otp_verified:${normalizedEmail}`

    if (token !== verifiedKey) {
      return false
    }

    const exists = await redis.get(verifiedKey)
    return exists === '1'
  }

  static async consumeOTPToken(email: string): Promise<void> {
    const redis = getRedis()
    const normalizedEmail = email.toLowerCase().trim()
    const verifiedKey = `otp_verified:${normalizedEmail}`
    await redis.del(verifiedKey)
  }
}
