import type { Request, Response, NextFunction } from 'express'
import { asyncHandler } from '../middleware/error.handler'
import { InvoiceService } from '../services/invoice.service'

export class InvoiceController {
  static generateInvoice = asyncHandler(async (req: Request, res: Response) => {
    const { orderId } = req.params

    const result = await InvoiceService.generateInvoice(orderId)
    res.json({
      status: 'success',
      message: 'Invoice generated successfully',
      data: {
        invoiceId: result.invoiceId,
        invoiceNumber: result.invoiceNumber,
        pdfUrl: result.pdfUrl,
      },
    })
  })

  static getInvoice = asyncHandler(async (req: Request, res: Response) => {
    const { orderId } = req.params

    const invoice = await InvoiceService.getInvoiceByOrderId(orderId)
    res.json({
      status: 'success',
      message: 'Invoice fetched successfully',
      data: { invoice },
    })
  })

  static downloadInvoice = asyncHandler(async (req: Request, res: Response) => {
    const { orderId } = req.params

    const invoice = await InvoiceService.getInvoiceByOrderId(orderId)
    if (!invoice.pdfUrl) {
      res.status(404).json({
        status: 'error',
        message: 'Invoice PDF not available',
      })
      return
    }

    // Redirect to the PDF URL (ImageKit / S3 / etc.)
    res.redirect(invoice.pdfUrl)
  })
}
