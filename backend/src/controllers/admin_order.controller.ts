import type { Request, Response, NextFunction } from 'express'
import { asyncHandler } from '../middleware/error.handler'
import { AdminOrderService } from '../services/admin_order.service'

export class AdminOrderController {
  static listOrders = asyncHandler(async (req: Request, res: Response) => {
    const filters = {
      status: req.query.status as string | undefined,
      from: req.query.from as string | undefined,
      to: req.query.to as string | undefined,
      limit: req.query.limit ? Number(req.query.limit) : 20,
      offset: req.query.offset ? Number(req.query.offset) : 0,
    }

    const result = await AdminOrderService.listOrders(filters)
    res.json({
      status: 'success',
      message: 'Orders fetched successfully',
      data: result,
    })
  })

  static getOrderDetail = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params
    const order = await AdminOrderService.getOrderDetail(id)
    res.json({
      status: 'success',
      message: 'Order details fetched successfully',
      data: { order },
    })
  })

  static updateOrderStatus = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params
    const { status } = req.body

    if (!status) {
      res.status(400).json({
        status: 'error',
        message: 'Status is required',
      })
      return
    }

    const order = await AdminOrderService.updateOrderStatus(id, status)
    res.json({
      status: 'success',
      message: `Order status updated to ${status}`,
      data: { order },
    })
  })

  static refundOrder = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params
    const { razorpay_payment_id, amount, reason } = req.body

    if (!razorpay_payment_id || !amount || !reason) {
      res.status(400).json({
        status: 'error',
        message: 'razorpay_payment_id, amount, and reason are required',
      })
      return
    }

    const result = await AdminOrderService.refundOrder(id, {
      razorpay_payment_id,
      amount,
      reason,
    })

    res.json({
      status: 'success',
      message: 'Order refunded successfully',
      data: result,
    })
  })
}
