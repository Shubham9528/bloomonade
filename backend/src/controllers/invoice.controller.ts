import type { Request, Response, NextFunction } from 'express'
import * as fs from 'fs'
import * as path from 'path'
import { asyncHandler } from '../middleware/error.handler'
import { InvoiceService } from '../services/invoice.service'
import { OrderRepository } from '../repositories/order.repository'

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

    // Verify the order exists before serving the invoice (authorization gate)
    const order = await OrderRepository.findById(orderId)
    if (!order) {
      res.status(404).json({
        status: 'error',
        message: 'Order not found',
      })
      return
    }

    const invoice = await InvoiceService.getInvoiceByOrderId(orderId)
    if (!invoice || !invoice.pdfUrl) {
      res.status(404).json({
        status: 'error',
        message: 'Invoice PDF not available',
      })
      return
    }

    const filePath = path.resolve(process.cwd(), invoice.pdfUrl)
    if (!fs.existsSync(filePath)) {
      res.status(404).json({
        status: 'error',
        message: 'Invoice PDF file not found on server',
      })
      return
    }

    res.download(filePath, `Invoice-${invoice.invoiceNumber}.pdf`)
  })

  static listInvoices = asyncHandler(async (req: Request, res: Response) => {
    const limit = req.query.limit ? Number(req.query.limit) : 50
    const offset = req.query.offset ? Number(req.query.offset) : 0

    const { invoices, total } = await InvoiceService.listInvoices({ limit, offset })
    res.json({
      status: 'success',
      message: 'Invoices fetched successfully',
      data: { invoices, total, limit, offset },
    })
  })

  static regenerateInvoice = asyncHandler(async (req: Request, res: Response) => {
    const { orderId } = req.params

    const result = await InvoiceService.regenerateInvoice(orderId)
    res.json({
      status: 'success',
      message: 'Invoice regenerated successfully',
      data: {
        invoiceId: result.invoiceId,
        invoiceNumber: result.invoiceNumber,
        pdfUrl: result.pdfUrl,
      },
    })
  })
}
