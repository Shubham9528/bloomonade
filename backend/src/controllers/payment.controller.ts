import type { Request, Response, NextFunction } from 'express'
import { asyncHandler } from '../middleware/error.handler'
import { PaymentService } from '../services/payment.service'

export class PaymentController {
  static createRazorpayOrder = asyncHandler(
    async (req: Request, res: Response) => {
      const { id } = req.params
      const { amount, receipt } = req.body

      if (!amount || typeof amount !== 'number') {
        res.status(400).json({
          status: 'error',
          message: 'Amount is required',
        })
        return
      }

      const result = await PaymentService.createRazorpayOrderForOrder({
        orderId: id,
        amount,
        receipt: receipt || `order_${id}`,
      })

      res.json({
        status: 'success',
        message: 'Razorpay order created',
        data: {
          razorpayOrderId: result.razorpayOrderId,
          amount: result.amount,
          currency: result.currency,
          keyId: result.keyId,
        },
      })
    },
  )
}
