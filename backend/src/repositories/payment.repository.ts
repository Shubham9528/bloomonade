import { BaseRepository } from './base.repository'

export class PaymentRepository extends BaseRepository {
  static async create(paymentData: {
    orderId: string
    razorpayPaymentId?: string
    razorpayOrderId?: string
    status: string
    amount: number
  }) {
    const result = await this.query(
      `INSERT INTO payments (
        order_id, razorpay_payment_id, razorpay_order_id, status, amount
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING id, order_id, razorpay_payment_id, razorpay_order_id, status, amount, created_at`,
      [
        paymentData.orderId,
        paymentData.razorpayPaymentId ?? null,
        paymentData.razorpayOrderId ?? null,
        paymentData.status,
        paymentData.amount,
      ],
    )
    return result.rows[0]
  }

  static async findByRazorpayPaymentId(paymentId: string) {
    const result = await this.query(
      `SELECT * FROM payments WHERE razorpay_payment_id = $1`,
      [paymentId],
    )
    return result.rows[0] ?? null
  }

  static async findByRazorpayOrderId(orderId: string) {
    const result = await this.query(
      `SELECT * FROM payments WHERE razorpay_order_id = $1`,
      [orderId],
    )
    return result.rows[0] ?? null
  }

  static async updateStatus(paymentId: string, status: string) {
    const result = await this.query(
      `UPDATE payments SET status = $1 WHERE id = $2 RETURNING *`,
      [status, paymentId],
    )
    return result.rows[0] ?? null
  }
}
