import { Router } from 'express'
import { z } from 'zod'
import { PaymentController } from '../controllers/payment.controller'
import { WebhookController } from '../controllers/webhook.controller'
import { validate } from '../middleware/validation.middleware'

const router = Router()

const createRazorpayOrderSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  receipt: z.string().optional(),
})

router.post(
  '/:id/payment',
  validate({ body: createRazorpayOrderSchema }),
  PaymentController.createRazorpayOrder,
)

// Webhook route needs raw body for signature verification
// Registered separately in app.ts with express.raw()
export const webhookRouter = Router()
webhookRouter.post(
  '/razorpay',
  WebhookController.razorpayWebhook,
)

export default router
