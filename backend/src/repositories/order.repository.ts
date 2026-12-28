import { BaseRepository } from './base.repository'

export class OrderRepository extends BaseRepository {
  static async create(orderData: {
    orderNumber: string
    customerName: string
    customerEmail: string
    customerPhone: string
    status: string
    paymentStatus: string
    razorpayOrderId?: string
    subtotal: number
    discount: number
    deliveryFee: number
    taxableAmount: number
    cgstAmount: number
    sgstAmount: number
    igstAmount: number
    roundOff: number
    total: number
    billingAddress: Record<string, unknown>
    shippingAddress: Record<string, unknown>
    placeOfSupply?: string
    customerGstn?: string
    notes?: string
  }) {
    const result = await this.query(
      `INSERT INTO orders (
        order_number, customer_name, customer_email, customer_phone,
        status, payment_status, razorpay_order_id,
        subtotal, discount, delivery_fee, taxable_amount,
        cgst_amount, sgst_amount, igst_amount, round_off, total,
        billing_address, shipping_address, place_of_supply, customer_gstn, notes
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16,
        $17, $18, $19, $20, $21
      ) RETURNING id, order_number, customer_name, customer_email, customer_phone,
        status, payment_status, razorpay_order_id, razorpay_payment_id,
        subtotal, discount, delivery_fee, taxable_amount, cgst_amount,
        sgst_amount, igst_amount, round_off, total, billing_address,
        shipping_address, place_of_supply, customer_gstn, notes,
        created_at, updated_at`,
      [
        orderData.orderNumber,
        orderData.customerName,
        orderData.customerEmail,
        orderData.customerPhone,
        orderData.status,
        orderData.paymentStatus,
        orderData.razorpayOrderId ?? null,
        orderData.subtotal,
        orderData.discount,
        orderData.deliveryFee,
        orderData.taxableAmount,
        orderData.cgstAmount,
        orderData.sgstAmount,
        orderData.igstAmount,
        orderData.roundOff,
        orderData.total,
        JSON.stringify(orderData.billingAddress),
        JSON.stringify(orderData.shippingAddress),
        orderData.placeOfSupply ?? null,
        orderData.customerGstn ?? null,
        orderData.notes ?? null,
      ],
    )
    return result.rows[0]
  }

  static async findByOrderNumber(orderNumber: string) {
    const result = await this.query(
      `SELECT * FROM orders WHERE order_number = $1`,
      [orderNumber],
    )
    return result.rows[0] ?? null
  }

  static async findById(id: string) {
    const result = await this.query(
      `SELECT * FROM orders WHERE id = $1`,
      [id],
    )
    return result.rows[0] ?? null
  }

  static async updatePayment(
    orderId: string,
    updates: {
      razorpayPaymentId?: string
      razorpaySignature?: string
      razorpayOrderId?: string
      paymentStatus?: string
      status?: string
    },
  ) {
    const fields: string[] = []
    const values: unknown[] = []
    let paramIdx = 1

    if (updates.razorpayPaymentId !== undefined) {
      fields.push(`razorpay_payment_id = $${paramIdx++}`)
      values.push(updates.razorpayPaymentId)
    }
    if (updates.razorpaySignature !== undefined) {
      fields.push(`razorpay_signature = $${paramIdx++}`)
      values.push(updates.razorpaySignature)
    }
    if (updates.razorpayOrderId !== undefined) {
      fields.push(`razorpay_order_id = $${paramIdx++}`)
      values.push(updates.razorpayOrderId)
    }
    if (updates.paymentStatus !== undefined) {
      fields.push(`payment_status = $${paramIdx++}`)
      values.push(updates.paymentStatus)
    }
    if (updates.status !== undefined) {
      fields.push(`status = $${paramIdx++}`)
      values.push(updates.status)
    }

    fields.push(`updated_at = now()`)
    values.push(orderId)

    const result = await this.query(
      `UPDATE orders SET ${fields.join(', ')} WHERE id = $${paramIdx} RETURNING *`,
      values,
    )
    return result.rows[0] ?? null
  }

  static async updateStatus(orderId: string, status: string) {
    const result = await this.query(
      `UPDATE orders SET status = $1, updated_at = now() WHERE id = $2 RETURNING *`,
      [status, orderId],
    )
    return result.rows[0] ?? null
  }
}
