import { Router } from 'express'
import { z } from 'zod'
import { DashboardController } from '../controllers/dashboard.controller'
import { validate } from '../middleware/validation.middleware'
import { adminAuth } from '../middleware/admin.auth'

const router = Router()

// All dashboard routes require authentication (admin + staff can read)
router.use(adminAuth)

const salesOverTimeQuerySchema = z.object({
  days: z.string().optional().transform((val) => (val ? Number(val) : 30)),
})

const topProductsQuerySchema = z.object({
  limit: z.string().optional().transform((val) => (val ? Number(val) : 10)),
})

router.get(
  '/stats',
  DashboardController.getStats,
)

router.get(
  '/sales-over-time',
  validate({ query: salesOverTimeQuerySchema }),
  DashboardController.getSalesOverTime,
)

router.get(
  '/top-products',
  validate({ query: topProductsQuerySchema }),
  DashboardController.getTopProducts,
)

router.get(
  '/orders-by-status',
  DashboardController.getOrdersByStatus,
)

export default router
