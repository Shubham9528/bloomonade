import { Router } from 'express'
import { z } from 'zod'
import { InvoiceController } from '../controllers/invoice.controller'
import { validate } from '../middleware/validation.middleware'
import { adminAuth } from '../middleware/admin.auth'
import { adminRole } from '../middleware/admin.role'

const router = Router()

// All admin invoice routes require authentication
router.use(adminAuth)

const listInvoicesQuerySchema = z.object({
  limit: z.string().optional().transform((val) => (val ? Number(val) : 50)),
  offset: z.string().optional().transform((val) => (val ? Number(val) : 0)),
})

router.get(
  '/',
  validate({ query: listInvoicesQuerySchema }),
  InvoiceController.listInvoices,
)

const regenerateInvoiceParamsSchema = z.object({
  orderId: z.string().uuid('Invalid order ID'),
})

router.post(
  '/:orderId/regenerate',
  validate({ params: regenerateInvoiceParamsSchema }),
  adminRole(['admin']), // Only admin role can regenerate invoices
  InvoiceController.regenerateInvoice,
)

export default router
