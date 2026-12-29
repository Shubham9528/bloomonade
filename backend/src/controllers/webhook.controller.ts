import type { Request, Response, NextFunction } from 'express'
import { asyncHandler } from '../middleware/error.handler'
import { PaymentService } from '../services/payment.service'

export class WebhookController {
  static razorpayWebhook = asyncHandler(
    async (req: Request, res: Response) => {
      const signature = req.headers['x-razorpay-signature'] as string

      if (!signature) {
        res.status(401).json({
          status: 'error',
          message: 'Missing Razorpay signature header',
        })
        return
      }

      // Express parses JSON body; we need raw body for signature verification.
      // This route is registered with express.raw() middleware in app.ts, so
      // req.body is a Buffer. Convert it back to the original UTF-8 string.
      let rawBody: string
      if (Buffer.isBuffer(req.body)) {
        rawBody = req.body.toString('utf8')
      } else if (typeof req.body === 'string') {
        rawBody = req.body
      } else {
        rawBody = JSON.stringify(req.body)
      }

      await PaymentService.handleWebhook(rawBody, signature)

      res.status(200).json({ status: 'success' })
    },
  )
}
