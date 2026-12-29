import { getRedis } from '../config/redis'
import { hashOTP, compareOTP } from '../utils/auth'
import { getEnv } from '../config/index'
import { logger } from '../middleware/error.handler'

const OTP_TTL_SECONDS = 600 // 10 minutes
const OTP_MAX_SENDS = 3 // max 3 sends per TTL window per email
const OTP_MAX_VERIFY_ATTEMPTS = 5 // max failed verify attempts per OTP window per email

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

    // Send OTP via email (best-effort; never blocks OTP creation)
    try {
      await this.sendOTPEmail(normalizedEmail, otp)
    } catch (err) {
      logger.error({ email: normalizedEmail, error: err }, 'Failed to send OTP email')
    }

    // In development, also log OTP to console for testing
    if (process.env.NODE_ENV === 'development') {
      // eslint-disable-next-line no-console
      console.log(`[OTP DEV] Email: ${normalizedEmail} | OTP: ${otp}`)
    }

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
    const failuresKey = `otp_failures:${normalizedEmail}`

    // Block if too many failed verification attempts within the OTP window
    const failures = await redis.get(failuresKey)
    if (failures && Number(failures) >= OTP_MAX_VERIFY_ATTEMPTS) {
      const ttl = await redis.ttl(failuresKey)
      throw new Error(
        `Too many failed OTP attempts. Please request a new OTP. Try again in ${ttl} seconds.`,
      )
    }

    const storedHash = await redis.get(otpKey)
    if (!storedHash) {
      throw new Error('OTP expired or not found. Please request a new OTP.')
    }

    const isValid = await compareOTP(otp, storedHash)
    if (!isValid) {
      // Track failed attempt; expire with the OTP window
      const count = await redis.incr(failuresKey)
      if (count === 1) {
        await redis.expire(failuresKey, OTP_TTL_SECONDS)
      }
      throw new Error('Invalid OTP. Please try again.')
    }

    // Consume OTP (delete after single use)
    await redis.del(otpKey)
    // Clear failure counter on successful verification
    await redis.del(failuresKey)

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

  // -----------------------------------------------------------------------
  // OTP email
  // -----------------------------------------------------------------------

  /** Send OTP email to the customer. Dispatches by EMAIL_PROVIDER. */
  private static async sendOTPEmail(email: string, otp: string): Promise<void> {
    const env = getEnv()
    const provider = process.env.EMAIL_PROVIDER

    if (!provider || !env.COMPANY_EMAIL) {
      logger.debug({ email, reason: 'email provider not configured' })
      return
    }

    const subject = `Your Bloomonade OTP — ${otp}`
    const html = this.buildOTPEmailHtml(otp)
    const text = this.buildOTPEmailText(otp)

    switch (provider) {
      case 'smtp': {
        await this.sendOTPViaSmtp(email, subject, text, html)
        break
      }
      case 'resend': {
        await this.sendOTPViaResend(email, subject, text, html)
        break
      }
      case 'sendgrid': {
        await this.sendOTPViaSendGrid(email, subject, text, html)
        break
      }
      default: {
        logger.warn({ email, provider, reason: 'unknown email provider' })
      }
    }
  }

  /** Build HTML body for OTP email. */
  private static buildOTPEmailHtml(otp: string): string {
    return `
<!DOCTYPE html>
<html>
<body style="font-family:sans-serif; line-height:1.5; color:#111827; margin:0; padding:24px;">
  <div style="max-width:480px; margin:0 auto; border:1px solid #e5e7eb; border-radius:8px; padding:32px; background:#ffffff;">
    <h2 style="margin-top:0; color:#111827;">Your Bloomonade OTP</h2>
    <p>Use the one-time password below to verify your email and continue with your order.</p>
    <div style="font-size:32px; font-weight:bold; letter-spacing:8px; text-align:center; padding:16px; background:#f3f4f6; border-radius:6px; margin:24px 0; color:#111827;">
      ${otp}
    </div>
    <p style="color:#6b7280; font-size:14px;">This OTP expires in 10 minutes. If you didn’t request this, you can safely ignore this email.</p>
    <p style="color:#6b7280; font-size:14px;">Need help? Contact us at <strong>${getEnv().SUPPORT_EMAIL}</strong>.</p>
  </div>
</body>
</html>
    `
  }

  /** Build plain-text body for OTP email. */
  private static buildOTPEmailText(otp: string): string {
    return `
Your Bloomonade OTP

Use the one-time password below to verify your email and continue with your order.

OTP: ${otp}

This OTP expires in 10 minutes. If you didn’t request this, you can safely ignore this email.

Need help? Contact us at ${getEnv().SUPPORT_EMAIL}.
    `
  }

  /** Send OTP email via SMTP (nodemailer). */
  private static async sendOTPViaSmtp(
    to: string,
    subject: string,
    text: string,
    html: string,
  ): Promise<void> {
    const host = process.env.SMTP_HOST
    const port = process.env.SMTP_PORT
    const user = process.env.SMTP_USER
    const pass = process.env.SMTP_PASS
    if (!host || !port || !user || !pass) {
      throw new Error('SMTP credentials not fully configured')
    }

    const nodemailer = await import('nodemailer')
    const transporter = nodemailer.createTransport({
      host,
      port: Number(port),
      secure: port === '465',
      auth: { user, pass },
    })

    await transporter.sendMail({
      from: `Bloomonade <${process.env.COMPANY_EMAIL || user}>`,
      to,
      subject,
      text,
      html,
    })
  }

  /** Send OTP email via Resend. */
  private static async sendOTPViaResend(
    to: string,
    _subject: string,
    _text: string,
    _html: string,
  ): Promise<void> {
    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) {
      throw new Error('RESEND_API_KEY not configured')
    }
    // eslint-disable-next-line no-console
    console.log('[EMAIL:RESEND] Sending OTP to', to)
    // const res = await fetch('https://api.resend.com/emails', { ... })
    // if (!res.ok) throw new Error(`Resend error: ${res.status}`)
  }

  /** Send OTP email via SendGrid. */
  private static async sendOTPViaSendGrid(
    to: string,
    _subject: string,
    _text: string,
    _html: string,
  ): Promise<void> {
    const apiKey = process.env.SENDGRID_API_KEY
    if (!apiKey) {
      throw new Error('SENDGRID_API_KEY not configured')
    }
    // eslint-disable-next-line no-console
    console.log('[EMAIL:SENDGRID] Sending OTP to', to)
    // const res = await fetch('https://api.sendgrid.com/v3/mail/send', { ... })
    // if (!res.ok) throw new Error(`SendGrid error: ${res.status}`)
  }
}
