import { BaseRepository } from './base.repository'

export class AdminOrderRepository extends BaseRepository {
  static async listOrders(filters: {
    status?: string
    from?: string
    to?: string
    limit?: number
    offset?: number
  }) {
    const { status, from, to, limit = 20, offset = 0 } = filters

    const conditions: string[] = []
    const values: unknown[] = []
    let paramIdx = 1

    if (status) {
      conditions.push(`status = $${paramIdx++}`)
      values.push(status)
    }
    if (from) {
      conditions.push(`created_at >= $${paramIdx++}`)
      values.push(from)
    }
    if (to) {
      conditions.push(`created_at <= $${paramIdx++}`)
      values.push(to)
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    const result = await this.query(
      `SELECT id, order_number, customer_name, customer_email, customer_phone,
              status, payment_status, subtotal, discount, delivery_fee,
              taxable_amount, cgst_amount, sgst_amount, igst_amount, round_off,
              total, razorpay_order_id, razorpay_payment_id,
              billing_address, shipping_address, place_of_supply, notes,
              created_at, updated_at
       FROM orders
       ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIdx++} OFFSET $${paramIdx++}`,
      [...values, limit, offset],
    )

    const countResult = await this.query(
      `SELECT COUNT(*)::int FROM orders ${whereClause}`,
      values,
    )

    return {
      orders: result.rows,
      total: countResult.rows[0].count,
      limit,
      offset,
    }
  }

  static async findOrderWithItems(orderId: string) {
    const orderResult = await this.query(
      `SELECT * FROM orders WHERE id = $1`,
      [orderId],
    )

    if (orderResult.rows.length === 0) return null

    const itemsResult = await this.query(
      `SELECT * FROM order_items WHERE order_id = $1 ORDER BY created_at ASC`,
      [orderId],
    )

    return {
      ...orderResult.rows[0],
      billing_address:
        typeof orderResult.rows[0].billing_address === 'string'
          ? JSON.parse(orderResult.rows[0].billing_address)
          : orderResult.rows[0].billing_address,
      shipping_address:
        typeof orderResult.rows[0].shipping_address === 'string'
          ? JSON.parse(orderResult.rows[0].shipping_address)
          : orderResult.rows[0].shipping_address,
      items: itemsResult.rows,
    }
  }
}
