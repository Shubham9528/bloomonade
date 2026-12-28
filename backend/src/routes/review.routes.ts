import { Router } from 'express'
import { z } from 'zod'
import { ReviewController } from '../controllers/review.controller'
import { validate } from '../middleware/validation.middleware'
import { adminAuth } from '../middleware/admin.auth'
import { adminRole } from '../middleware/admin.role'

const router = Router()

// Public routes
const submitReviewSchema = z.object({
  productId: z.string().uuid('Invalid product ID'),
  variant: z.string().min(1, 'Variant is required'),
  reviewerName: z.string().min(2, 'Name must be at least 2 characters'),
  rating: z.number().min(1).max(5, 'Rating must be between 1 and 5'),
  comment: z.string().min(6, 'Comment must be at least 6 characters'),
})

const listReviewsQuerySchema = z.object({
  productId: z.string().optional(),
  rating: z.string().optional().transform((val) => (val ? Number(val) : undefined)),
  sortBy: z
    .enum(['recent', 'highest', 'lowest'])
    .optional()
    .default('recent'),
  page: z.string().optional().transform((val) => (val ? Number(val) : 1)),
  limit: z.string().optional().transform((val) => (val ? Number(val) : 10)),
})

router.post(
  '/',
  validate({ body: submitReviewSchema }),
  ReviewController.submitReview,
)

router.get(
  '/',
  validate({ query: listReviewsQuerySchema }),
  ReviewController.listReviews,
)

// Admin routes (require authentication)
router.use(adminAuth)

router.get(
  '/admin',
  validate({ query: listReviewsQuerySchema }),
  ReviewController.listReviews,
)

const updateReviewSchema = z.object({
  isVerified: z.boolean().optional(),
  comment: z.string().min(6).optional(),
  reviewerName: z.string().min(2).optional(),
})

router.put(
  '/admin/:id',
  validate({ body: updateReviewSchema }),
  adminRole(['admin', 'staff']),
  ReviewController.updateReview,
)

router.delete(
  '/admin/:id',
  adminRole(['admin']),
  ReviewController.deleteReview,
)

export default router
