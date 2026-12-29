import { Router } from 'express'
import { z } from 'zod'
import { OrderController } from '../controllers/order.controller'
import { validate } from '../middleware/validation.middleware'

const router = Router()

const placeOrderSchema = z.object({
  customerName: z.string().min(2, 'Name must be at least 2 characters'),
  customerEmail: z.string().email('Invalid email address'),
  customerPhone: z.string().min(10, 'Invalid phone number'),
  billingAddress: z.record(z.unknown()),
  shippingAddress: z.record(z.unknown()),
  items: z.array(
    z.object({
      productId: z.string().min(1, 'Invalid product ID'),
      variant: z.string().min(1),
      packOption: z.string().min(1),
      packSize: z.number().positive(),
      volumeValue: z.string().min(1),
      volumeLabel: z.string().min(1),
      volumeMultiplier: z.number().positive(),
      quantity: z.number().int().positive(),
    }),
  ),
  otpToken: z.string().min(1, 'OTP verification token is required'),
  notes: z.string().optional(),
  placeOfSupply: z.string().optional(),
  customerGstn: z.string().optional(),
})

router.post(
  '/',
  validate({ body: placeOrderSchema }),
  OrderController.placeOrder,
)

router.get(
  '/:id/status',
  OrderController.getOrderStatus,
)

export default router
