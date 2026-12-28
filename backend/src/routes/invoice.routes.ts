import { Router } from 'express'
import { InvoiceController } from '../controllers/invoice.controller'

const router = Router()

// Generate invoice for an order (typically after payment)
router.post(
  '/:orderId/generate',
  InvoiceController.generateInvoice,
)

// Get invoice details for an order
router.get(
  '/:orderId',
  InvoiceController.getInvoice,
)

// Download invoice PDF for an order
router.get(
  '/:orderId/download',
  InvoiceController.downloadInvoice,
)

export default router
