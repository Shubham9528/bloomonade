import { AdminOrderRepository } from '../repositories/admin_order.repository'
import { OrderRepository } from '../repositories/order.repository'
import { PaymentRepository } from '../repositories/payment.repository'
import { getRazorpayClient } from '../utils/razorpay'
import { AppError, NotFoundError, ConflictError } from '../utils/errors'

export interface OrderFilter {
  status?: string
  from?: string
  to?: string
  limit?: number
  offset?: number
}

export interface UpdateOrderStatusInput {
  status: string
}

export interface RefundOrderInput {
  razorpay_payment_id: string
  amount: number
  reason: string
}

export class AdminOrderService {
  static async listOrders(filters: OrderFilter) {
    return AdminOrderRepository.listOrders(filters)
  }

  static async getOrderDetail(orderId: string) {
    const order = await AdminOrderRepository.findOrderWithItems(orderId)
    if (!order) {
      throw new NotFoundError(`Order ${orderId} not found`)
    }
    return order
  }

  static async updateOrderStatus(orderId: string, status: string) {
    const validStatuses = [
      'pending',
      'paid',
      'confirmed',
      'packed',
      'shipped',
      'out_for_delivery',
      'delivered',
      'cancelled',
      'failed',
    ]

    if (!validStatuses.includes(status)) {
      throw new ConflictError(
        `Invalid status '${status}'. Valid: ${validStatuses.join(', ')}`,
      )
    }

    const order = await OrderRepository.updateStatus(orderId, status)
    if (!order) {
      throw new NotFoundError(`Order ${orderId} not found`)
    }

    return order
  }

  static async refundOrder(orderId: string, input: RefundOrderInput) {
    const { razorpay_payment_id, amount, reason } = input

    const order = await OrderRepository.findById(orderId)
    if (!order) {
      throw new NotFoundError(`Order ${orderId} not found`)
    }

    if (order.payment_status !== 'paid') {
      throw new ConflictError('Order is not paid, cannot refund')
    }

    // Create refund with Razorpay first; only update local DB on success.
    let razorpayRefund: any
    try {
      const razorpay = getRazorpayClient()
      razorpayRefund = await razorpay.payments.refund(razorpay_payment_id, {
        amount,
      })
    } catch (err) {
      throw new AppError(
        `Razorpay refund failed: ${err instanceof Error ? err.message : String(err)}`,
        502,
      )
    }

    const updatedOrder = await OrderRepository.updatePayment(orderId, {
      paymentStatus: 'refunded',
      status: 'cancelled',
    })

    await PaymentRepository.create({
      orderId,
      razorpayPaymentId: razorpay_payment_id,
      razorpayOrderId: order.razorpay_order_id,
      status: 'refunded',
      amount,
    })

    return {
      order: updatedOrder,
      refund: {
        id: razorpayRefund.id,
        paymentId: razorpayRefund.payment_id,
        amount: razorpayRefund.amount,
        reason,
        status: razorpayRefund.status,
      },
    }
  }
}
