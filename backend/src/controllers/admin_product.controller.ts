import type { Request, Response, NextFunction } from 'express'
import { asyncHandler } from '../middleware/error.handler'
import { AdminProductService } from '../services/admin_product.service'
import type { ProductDTO } from '../types'

export class AdminProductController {
  static listAll = asyncHandler(async (req: Request, res: Response) => {
    const filters = {
      search: req.query.search as string | undefined,
      isActive:
        req.query.is_active !== undefined
          ? req.query.is_active === 'true'
          : undefined,
      limit: req.query.limit ? Number(req.query.limit) : 20,
      offset: req.query.offset ? Number(req.query.offset) : 0,
    }

    const result = await AdminProductService.listAll(filters)
    res.json({
      status: 'success',
      message: 'Products fetched successfully',
      data: result,
    })
  })

  static getById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params
    const product: ProductDTO = await AdminProductService.getById(id)
    res.json({
      status: 'success',
      message: 'Product fetched successfully',
      data: { product },
    })
  })

  static create = asyncHandler(async (req: Request, res: Response) => {
    const product: ProductDTO = await AdminProductService.create(req.body)
    res.status(201).json({
      status: 'success',
      message: 'Product created successfully',
      data: { product },
    })
  })

  static update = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params
    const product: ProductDTO = await AdminProductService.update(id, req.body)
    res.json({
      status: 'success',
      message: 'Product updated successfully',
      data: { product },
    })
  })

  static softDelete = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params
    const result = await AdminProductService.softDelete(id)
    res.json({
      status: 'success',
      message: 'Product deactivated successfully',
      data: result,
    })
  })
}
