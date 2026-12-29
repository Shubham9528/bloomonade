import { Router } from 'express'
import { z } from 'zod'
import { AdminController } from '../controllers/admin.controller'
import { validate } from '../middleware/validation.middleware'
import { adminAuth } from '../middleware/admin.auth'
import { adminRole } from '../middleware/admin.role'
import { rateLimit } from '../middleware/rate.limit.middleware'

const router = Router()

// Stricter rate limit on admin login to prevent brute force: 5 attempts / 15 min per IP
const adminLoginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  keyGenerator: (req) => `admin:login:${req.ip ?? 'unknown'}`,
})

const adminLoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

router.post(
  '/login',
  adminLoginRateLimit,
  validate({ body: adminLoginSchema }),
  AdminController.login,
)

// Example protected admin route (role-based)
router.get(
  '/dashboard',
  adminAuth,
  adminRole(['admin', 'staff']),
  (_req, res) => {
    res.json({ status: 'success', message: 'Admin dashboard data', data: {} })
  },
)

export default router
