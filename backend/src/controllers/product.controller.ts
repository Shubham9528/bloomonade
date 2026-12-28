import type { Request, Response, NextFunction } from 'express'
import type { ApiResponse } from '../types'
import { successResponse, errorResponse } from '../utils/response'
import { ProductService } from '../services/product.service'
import { asyncHandler } from '../middleware/error.handler'

export class ProductController {
  static getAllProducts = asyncHandler(async (req: Request, res: Response) => {
    const products = await ProductService.getAllProducts()
    const response: ApiResponse<ProductDTO[]> = successResponse(products)
    res.json(response)
  })

  static getProductByVariant = asyncHandler(async (req: Request, res: Response) => {
    const { variant } = req.params
    const product = await ProductService.getProductByVariant(variant)
    const response: ApiResponse<ProductDTO> = successResponse(product)
    res.json(response)
  })
}

import type { ProductDTO } from '../types'
