import Razorpay from 'razorpay'
import crypto from 'crypto'
import { getEnv } from '../config/index'

export interface RazorpayOrderInput {
  amount: number // paise
  currency?: string
  receipt: string
  notes?: Record<string, string>
}

export interface RazorpayOrderResponse {
  id: string
  amount: number
  currency: string
  receipt: string
  status: string
  created_at: number
}

let razorpayInstance: Razorpay | null = null

export function getRazorpayClient(): Razorpay {
  if (!razorpayInstance) {
    const env = getEnv()
    const keyId = env.RAZORPAY_KEY_ID
    const keySecret = env.RAZORPAY_KEY_SECRET
    if (!keyId || !keySecret) {
      throw new Error('RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be configured')
    }
    razorpayInstance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    })
  }
  return razorpayInstance
}

export function createRazorpayOrder(input: RazorpayOrderInput): Promise<RazorpayOrderResponse> {
  const client = getRazorpayClient()
  return client.orders.create({
    amount: input.amount,
    currency: input.currency ?? 'INR',
    receipt: input.receipt,
    notes: input.notes,
  }).then((order: any) => ({
    id: order.id,
    amount: Number(order.amount),
    currency: order.currency,
    receipt: order.receipt,
    status: order.status,
    created_at: order.created_at,
  }))
}

export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string,
): boolean {
  const env = getEnv()
  const secret = env.RAZORPAY_WEBHOOK_SECRET
  if (!secret) {
    throw new Error('RAZORPAY_WEBHOOK_SECRET is not configured')
  }

  const body = `${orderId}|${paymentId}`
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(body)
    .digest('hex')

  return expectedSignature === signature
}

export function verifyRazorpayWebhookSignature(
  body: string,
  signature: string,
): boolean {
  const env = getEnv()
  const secret = env.RAZORPAY_WEBHOOK_SECRET
  if (!secret) {
    throw new Error('RAZORPAY_WEBHOOK_SECRET is not configured')
  }

  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(body)
    .digest('hex')

  return expectedSignature === signature
}
