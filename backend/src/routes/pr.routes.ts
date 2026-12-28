import { Router } from 'express'
import { z } from 'zod'
import { PRController } from '../controllers/pr.controller'
import { validate } from '../middleware/validation.middleware'
import { adminAuth } from '../middleware/admin.auth'
import { adminRole } from '../middleware/admin.role'

const router = Router()

const submitPRSchema = z.object({
  creatorName: z.string().min(2, 'Name must be at least 2 characters'),
  creatorEmail: z.string().email('Invalid email address'),
  creatorPhone: z.string().optional(),
  socialMediaHandles: z.record(z.string()).optional().default({}),
  followerCount: z
    .number()
    .int()
    .positive('Follower count must be positive')
    .optional(),
  category: z.string().optional(),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

// Public route — submit PR / creator application
router.post(
  '/apply',
  validate({ body: submitPRSchema }),
  PRController.submitPRApplication,
)

// Admin routes — require authentication
router.use(adminAuth)

// List all PR applications (admin + staff), optional ?status filter
router.get(
  '/admin/pr-applications',
  PRController.listPRApplications,
)

// Get a single PR application (admin + staff)
router.get(
  '/admin/pr-applications/:id',
  PRController.getPRApplicationById,
)

// Update PR application status (admin only)
const updateStatusSchema = z.object({
  status: z.enum(['pending', 'shortlisted', 'approved', 'rejected']),
  reviewNotes: z.string().optional(),
})

router.put(
  '/admin/pr-applications/:id/status',
  validate({ body: updateStatusSchema }),
  adminRole(['admin']),
  PRController.updatePRApplicationStatus,
)

export default router
