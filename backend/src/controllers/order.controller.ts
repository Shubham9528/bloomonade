import type { Request, Response, NextFunction } from 'express'
import { asyncHandler } from '../middleware/error.handler'
import { OrderService } from '../services/order.service'
import { OrderRepository } from '../repositories/order.repository'
import { NotFoundError } from '../utils/errors'

export class OrderController {
  static placeOrder = asyncHandler(async (req: Request, res: Response) => {
    const result = await OrderService.placeOrder(req.body)
    res.status(201).json({
      status: 'success',
      message: 'Order placed successfully',
      data: {
        orderId: result.orderId,
        orderNumber: result.orderNumber,
        total: result.total,
        paymentStatus: result.paymentStatus,
        status: result.status,
      },
    })
  })

  static getOrderStatus = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params

    if (!id) {
      throw new NotFoundError('Order ID or order number is required')
    }

    // Accept either an order_number (e.g., TWX-XXXXXXXXX) or a UUID id
    const isOrderNumber = id.startsWith('TWX-')

    let order
    if (isOrderNumber) {
      order = await OrderRepository.findByOrderNumber(id)
    } else {
      order = await OrderRepository.findById(id)
    }

    if (!order) {
      throw new NotFoundError('Order not found')
    }

    // Return only tracking-safe fields — no customer PII
    res.json({
      status: 'success',
      message: 'Order status fetched successfully',
      data: {
        orderNumber: order.order_number,
        status: order.status,
        paymentStatus: order.payment_status,
        total: order.total,
        estimatedDelivery: order.estimated_delivery || null,
        createdAt: order.created_at,
      },
    })
  })
}
