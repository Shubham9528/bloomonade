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

// Company settings — read for admin + staff, write for admin only
router.get(
  '/company',
  adminAuth,
  adminRole(['admin', 'staff']),
  AdminController.getCompany,
)

const updateCompanySchema = z.object({
  companyGstn: z.string().min(1, 'GSTN is required').optional(),
  companyName: z.string().min(1, 'Company name is required').optional(),
  companyAddress: z.string().min(1, 'Company address is required').optional(),
  companyEmail: z.string().email('Invalid email address').optional().nullable(),
  companyPhone: z.string().min(1, 'Company phone is required').optional().nullable(),
  bankName: z.string().min(1, 'Bank name is required').optional().nullable(),
  bankIfsc: z.string().min(1, 'IFSC is required').optional().nullable(),
  bankAccountNo: z.string().min(1, 'Bank account number is required').optional().nullable(),
  supportEmail: z.string().email('Invalid email address').optional().nullable(),
  supportPhone: z.string().min(1, 'Support phone is required').optional().nullable(),
  termsConditions: z.string().min(1, 'Terms and conditions are required').optional().nullable(),
  isActive: z.boolean().optional(),
})

router.put(
  '/company',
  adminAuth,
  adminRole(['admin']),
  validate({ body: updateCompanySchema }),
  AdminController.updateCompany,
)

// Staff management — read for admin + staff, write for admin only
router.get(
  '/staff',
  adminAuth,
  adminRole(['admin', 'staff']),
  AdminController.listStaff,
)

const createStaffSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['admin', 'staff']).default('staff'),
  fullName: z.string().min(1, 'Full name is required').optional(),
})

router.post(
  '/staff',
  adminAuth,
  adminRole(['admin']),
  validate({ body: createStaffSchema }),
  AdminController.createStaff,
)

const staffIdSchema = z.object({
  id: z.string().uuid('Invalid staff ID'),
})

const updateStaffSchema = z.object({
  role: z.enum(['admin', 'staff']).optional(),
  isActive: z.boolean().optional(),
  fullName: z.string().min(1).optional(),
})

router.put(
  '/staff/:id',
  adminAuth,
  adminRole(['admin']),
  validate({ params: staffIdSchema, body: updateStaffSchema }),
  AdminController.updateStaff,
)

router.delete(
  '/staff/:id',
  adminAuth,
  adminRole(['admin']),
  validate({ params: staffIdSchema }),
  AdminController.deactivateStaff,
)

export default router
