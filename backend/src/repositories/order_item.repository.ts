import { BaseRepository } from './base.repository'

export class OrderItemRepository extends BaseRepository {
  static async create(items: Array<{
    orderId: string
    productId?: string
    variant: string
    name: string
    packOption: string
    packSize: number
    volumeValue: string
    volumeLabel?: string
    volumeMultiplier: number
    quantity: number
    unitPrice: number
    totalPrice: number
  }>) {
    if (items.length === 0) return []

    const values: unknown[] = []
    const placeholders: string[] = []
    let paramIdx = 1

    for (const item of items) {
      placeholders.push(
        `($${paramIdx++}, $${paramIdx++}, $${paramIdx++}, $${paramIdx++}, ` +
        `$${paramIdx++}, $${paramIdx++}, $${paramIdx++}, $${paramIdx++}, ` +
        `$${paramIdx++}, $${paramIdx++}, $${paramIdx++})`
      )
      values.push(
        item.orderId,
        item.productId ?? null,
        item.variant,
        item.name,
        item.packOption,
        item.packSize,
        item.volumeValue,
        item.volumeLabel ?? null,
        item.volumeMultiplier,
        item.quantity,
        item.unitPrice,
        item.totalPrice,
      )
    }

    const result = await this.query(
      `INSERT INTO order_items (
        order_id, product_id, variant, name, pack_option, pack_size,
        volume_value, volume_label, volume_multiplier, quantity,
        unit_price, total_price
      ) VALUES ${placeholders.join(', ')}
      RETURNING id, order_id, product_id, variant, name, pack_option, pack_size,
        volume_value, volume_label, volume_multiplier, quantity,
        unit_price, total_price, created_at`,
      values,
    )
    return result.rows
  }

  static async findByOrderId(orderId: string) {
    const result = await this.query(
      `SELECT * FROM order_items WHERE order_id = $1 ORDER BY created_at ASC`,
      [orderId],
    )
    return result.rows
  }
}
