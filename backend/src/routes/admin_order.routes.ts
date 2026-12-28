import { Router } from 'express'
import { z } from 'zod'
import { AdminOrderController } from '../controllers/admin_order.controller'
import { validate } from '../middleware/validation.middleware'
import { adminAuth } from '../middleware/admin.auth'
import { adminRole } from '../middleware/admin.role'

const router = Router()

// All admin order routes require authentication
router.use(adminAuth)

const listOrdersQuerySchema = z.object({
  status: z.string().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
  limit: z.string().optional().transform((val) => (val ? Number(val) : 20)),
  offset: z.string().optional().transform((val) => (val ? Number(val) : 0)),
})

router.get(
  '/',
  validate({ query: listOrdersQuerySchema }),
  AdminOrderController.listOrders,
)

router.get(
  '/:id',
  AdminOrderController.getOrderDetail,
)

const updateOrderStatusSchema = z.object({
  status: z.string().min(1, 'Status is required'),
})

router.put(
  '/:id/status',
  validate({ body: updateOrderStatusSchema }),
  AdminOrderController.updateOrderStatus,
)

const refundOrderSchema = z.object({
  razorpay_payment_id: z.string().min(1, 'Payment ID is required'),
  amount: z.number().positive('Amount must be positive'),
  reason: z.string().min(1, 'Reason is required'),
})

router.post(
  '/:id/refund',
  validate({ body: refundOrderSchema }),
  adminRole(['admin']), // Only admin role can process refunds
  AdminOrderController.refundOrder,
)

export default router
