import { getClient } from '../config/database'
import { OrderRepository } from '../repositories/order.repository'
import { PaymentRepository } from '../repositories/payment.repository'
import { InvoiceService } from '../services/invoice.service'
import { NotificationService } from './notification.service'
import {
  createRazorpayOrder,
  verifyRazorpayWebhookSignature,
} from '../utils/razorpay'
import { AppError, ConflictError, NotFoundError } from '../utils/errors'
import { getEnv } from '../config/index'

export interface RazorpayOrderCreateInput {
  orderId: string
  amount: number // paise
  receipt: string
}

export interface RazorpayOrderCreateResult {
  razorpayOrderId: string
  amount: number
  currency: string
  keyId: string
}

export interface WebhookEntity {
  id: string
  order_id: string
  amount: number
  status: string
  signature?: string
}

export interface WebhookPayload {
  event: string
  payload: {
    payment?: { entity: WebhookEntity }
    order?: { entity: { id: string; status: string; amount: number } }
  }
}

export class PaymentService {
  static async createRazorpayOrderForOrder(
    input: RazorpayOrderCreateInput,
  ): Promise<RazorpayOrderCreateResult> {
    const { orderId, amount, receipt } = input

    // Verify order exists
    const order = await OrderRepository.findById(orderId)
    if (!order) {
      throw new NotFoundError(`Order ${orderId} not found`)
    }

    if (order.payment_status === 'paid') {
      throw new ConflictError('Order is already paid')
    }

    const env = getEnv()
    const keyId = env.RAZORPAY_KEY_ID
    if (!keyId) {
      throw new Error('RAZORPAY_KEY_ID is not configured')
    }

    const razorpayOrder = await createRazorpayOrder({
      amount,
      currency: 'INR',
      receipt,
    })

    // Update order with razorpay_order_id
    await OrderRepository.updatePayment(orderId, {
      razorpayOrderId: razorpayOrder.id,
    })

    // Create payment record
    await PaymentRepository.create({
      orderId,
      razorpayOrderId: razorpayOrder.id,
      status: 'created',
      amount,
    })

    return {
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId,
    }
  }

  static async handleWebhook(rawBody: string, signature: string): Promise<void> {
    // Verify webhook signature
    const isValid = verifyRazorpayWebhookSignature(rawBody, signature)
    if (!isValid) {
      throw new AppError('Invalid Razorpay webhook signature', 401)
    }

    const payload: WebhookPayload = JSON.parse(rawBody)
    const event = payload.event

    // Only handle payment events
    if (
      event !== 'payment.captured' &&
      event !== 'payment.failed' &&
      event !== 'order.paid'
    ) {
      return
    }

    const paymentEntity = payload.payload?.payment?.entity

    if (!paymentEntity) {
      return
    }

    const { order_id: razorpayOrderId, id: razorpayPaymentId, amount, status } =
      paymentEntity

    const client = await getClient()
    try {
      await client.query('BEGIN')

      // Find order by razorpay_order_id
      const orderResult = await client.query(
        `SELECT * FROM orders WHERE razorpay_order_id = $1`,
        [razorpayOrderId],
      )

      if (orderResult.rows.length === 0) {
        await client.query('ROLLBACK')
        throw new NotFoundError(
          `Order not found for Razorpay order ${razorpayOrderId}`,
        )
      }

      const order = orderResult.rows[0]

      // Check if payment already processed (idempotency)
      const existingPayment = await PaymentRepository.findByRazorpayPaymentId(
        razorpayPaymentId,
      )
      if (existingPayment) {
        await client.query('ROLLBACK')
        return
      }

      let newOrderStatus: string
      let newPaymentStatus: string

      if (event === 'payment.captured' || event === 'order.paid') {
        newOrderStatus = 'paid'
        newPaymentStatus = 'paid'
      } else if (event === 'payment.failed') {
        newOrderStatus = 'failed'
        newPaymentStatus = 'failed'
      } else {
        await client.query('ROLLBACK')
        return
      }

      // Update order
      await client.query(
        `UPDATE orders SET
          razorpay_payment_id = $1,
          razorpay_signature = $2,
          payment_status = $3,
          status = $4,
          updated_at = now()
        WHERE id = $5`,
        [
          razorpayPaymentId,
          paymentEntity.signature ?? null,
          newPaymentStatus,
          newOrderStatus,
          order.id,
        ],
      )

      // Create payment audit record
      await client.query(
        `INSERT INTO payments (
          order_id, razorpay_payment_id, razorpay_order_id, status, amount
        ) VALUES ($1, $2, $3, $4, $5)`,
        [order.id, razorpayPaymentId, razorpayOrderId, newPaymentStatus, amount],
      )

      await client.query('COMMIT')

      // Trigger notifications after commit (best-effort, don't fail webhook)
      if (newPaymentStatus === 'paid') {
        try {
          await NotificationService.sendOrderConfirmation(order.id)
        } catch (err) {
          // eslint-disable-next-line no-console
          console.error('Notification failed after payment:', err)
          // Notifications are best-effort; don't fail the webhook
        }

        // Auto-generate GST invoice after payment confirmation
        try {
          await InvoiceService.generateInvoice(order.id)
        } catch (err) {
          // eslint-disable-next-line no-console
          console.error('Invoice generation failed after payment:', err)
          // Invoice generation is best-effort; don't fail the webhook
        }
      }
    } catch (err) {
      await client.query('ROLLBACK')
      throw err
    } finally {
      client.release()
    }
  }
}

