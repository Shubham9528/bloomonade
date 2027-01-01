import { DashboardRepository } from '../repositories/dashboard.repository'

export interface DashboardStats {
  totalOrders: number
  totalRevenue: number
  pendingOrders: number
  paidOrders: number
  cancelledOrders: number
  averageOrderValue: number
}

export interface SalesOverTimePoint {
  date: string
  orders: number
  revenue: number
}

export interface TopProduct {
  productId: string
  productName: string
  quantitySold: number
  revenue: number
}

export interface OrdersByStatus {
  status: string
  count: number
  revenue: number
}

export class DashboardService {
  static async getStats(): Promise<DashboardStats> {
    return DashboardRepository.getStats()
  }

  static async getSalesOverTime(days: number): Promise<SalesOverTimePoint[]> {
    if (days < 1 || days > 365) {
      throw new Error('days must be between 1 and 365')
    }
    return DashboardRepository.getSalesOverTime(days)
  }

  static async getTopProducts(limit: number): Promise<TopProduct[]> {
    if (limit < 1 || limit > 100) {
      throw new Error('limit must be between 1 and 100')
    }
    return DashboardRepository.getTopProducts(limit)
  }

  static async getOrdersByStatus(): Promise<OrdersByStatus[]> {
    return DashboardRepository.getOrdersByStatus()
  }
}
