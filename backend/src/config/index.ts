import 'dotenv/config'
import { z } from 'zod'

const envSchema = z.object({
  PORT: z.string().default('3000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url(),
  ALLOWED_ORIGINS: z.string(),
  IMAGEKIT_URL_ENDPOINT: z.string().url().optional(),
  IMAGEKIT_PUBLIC_KEY: z.string().optional(),
  IMAGEKIT_PRIVATE_KEY: z.string().optional(),
  IMAGEKIT_UPLOAD_ENDPOINT: z.string().url().optional(),
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
  COMPANY_GSTN: z.string().optional(),
  COMPANY_NAME: z.string().optional(),
  COMPANY_ADDRESS: z.string().optional(),
  COMPANY_EMAIL: z.string().email().optional(),
  COMPANY_PHONE: z.string().optional(),
  BANK_NAME: z.string().optional(),
  BANK_IFSC: z.string().optional(),
  BANK_ACCOUNT_NO: z.string().optional(),
  SUPPORT_EMAIL: z.string().email().optional(),
  SUPPORT_PHONE: z.string().optional(),
  TERMS_CONDITIONS: z.string().optional(),
  JWT_SECRET: z.string().min(16).optional(),
  JWT_EXPIRES_IN: z.string().default('8h'),
  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_PASSWORD: z.string().optional(),
  FRONTEND_URL: z.string().url().optional(),
  SELLER_STATE: z.string().default('Gujarat'),
})

type Env = z.infer<typeof envSchema>

let env: Env

export function getEnv(): Env {
  if (!env) {
    const parsed = envSchema.safeParse(process.env)
    if (!parsed.success) {
      // eslint-disable-next-line no-console
      console.error('Invalid environment variables:', parsed.error.format())
      process.exit(1)
    }
    env = parsed.data
  }
  return env
}
