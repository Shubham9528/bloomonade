import { BaseRepository } from './base.repository'

export class DashboardRepository extends BaseRepository {
  static async getStats() {
    const ordersResult = await this.query(
      `SELECT
        COUNT(*)::int AS total_orders,
        COALESCE(SUM(total)::int, 0) AS total_revenue,
        COUNT(*) FILTER (WHERE status = 'pending')::int AS pending_orders,
        COUNT(*) FILTER (WHERE status = 'paid')::int AS paid_orders,
        COUNT(*) FILTER (WHERE status = 'cancelled')::int AS cancelled_orders
       FROM orders`,
    )

    const aovResult = await this.query(
      `SELECT COALESCE(AVG(total)::numeric, 0) AS avg_order_value FROM orders`,
    )

    const row = ordersResult.rows[0]
    return {
      totalOrders: Number(row.total_orders),
      totalRevenue: Number(row.total_revenue),
      pendingOrders: Number(row.pending_orders),
      paidOrders: Number(row.paid_orders),
      cancelledOrders: Number(row.cancelled_orders),
      averageOrderValue: Number(aovResult.rows[0].avg_order_value),
    }
  }

  static async getSalesOverTime(days: number) {
    const result = await this.query(
      `SELECT
        DATE(created_at) AS date,
        COUNT(*)::int AS orders,
        COALESCE(SUM(total)::int, 0) AS revenue
       FROM orders
       WHERE created_at >= NOW() - ($1 || ' days')::interval
       GROUP BY DATE(created_at)
       ORDER BY date ASC`,
      [days],
    )

    return result.rows.map((row) => ({
      date: row.date,
      orders: Number(row.orders),
      revenue: Number(row.revenue),
    }))
  }

  static async getTopProducts(limit: number) {
    const result = await this.query(
      `SELECT
        oi.product_id,
        oi.name AS product_name,
        SUM(oi.quantity)::int AS quantity_sold,
        COALESCE(SUM(oi.total_price)::int, 0) AS revenue
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       GROUP BY oi.product_id, oi.name
       ORDER BY quantity_sold DESC
       LIMIT $1`,
      [limit],
    )

    return result.rows.map((row) => ({
      productId: row.product_id,
      productName: row.product_name,
      quantitySold: Number(row.quantity_sold),
      revenue: Number(row.revenue),
    }))
  }

  static async getOrdersByStatus() {
    const result = await this.query(
      `SELECT
        status,
        COUNT(*)::int AS count,
        COALESCE(SUM(total)::int, 0) AS revenue
       FROM orders
       GROUP BY status
       ORDER BY count DESC`,
    )

    return result.rows.map((row) => ({
      status: row.status,
      count: Number(row.count),
      revenue: Number(row.revenue),
    }))
  }
}
