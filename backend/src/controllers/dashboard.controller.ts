import type { Request, Response } from 'express'
import { asyncHandler } from '../middleware/error.handler'
import { DashboardService } from '../services/dashboard.service'

export class DashboardController {
  static getStats = asyncHandler(async (req: Request, res: Response) => {
    const stats = await DashboardService.getStats()
    res.json({
      status: 'success',
      message: 'Dashboard stats fetched successfully',
      data: { stats },
    })
  })

  static getSalesOverTime = asyncHandler(async (req: Request, res: Response) => {
    const days = req.query.days ? Number(req.query.days) : 30
    const result = await DashboardService.getSalesOverTime(days)
    res.json({
      status: 'success',
      message: 'Sales over time fetched successfully',
      data: { salesOverTime: result },
    })
  })

  static getTopProducts = asyncHandler(async (req: Request, res: Response) => {
    const limit = req.query.limit ? Number(req.query.limit) : 10
    const result = await DashboardService.getTopProducts(limit)
    res.json({
      status: 'success',
      message: 'Top products fetched successfully',
      data: { topProducts: result },
    })
  })

  static getOrdersByStatus = asyncHandler(async (_req: Request, res: Response) => {
    const result = await DashboardService.getOrdersByStatus()
    res.json({
      status: 'success',
      message: 'Orders by status fetched successfully',
      data: { ordersByStatus: result },
    })
  })
}
