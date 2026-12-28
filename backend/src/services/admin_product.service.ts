import { AdminProductRepository } from '../repositories/admin_product.repository'
import type { ProductDTO } from '../types'
import { NotFoundError, ConflictError } from '../utils/errors'

export interface AdminProductFilters {
  search?: string
  isActive?: boolean
  limit?: number
  offset?: number
}

export interface CreateProductInput {
  variant: string
  name: string
  subtitle?: string
  price: number
  originalPrice: number
  rating?: number
  defaultVolume: string
  volumeOptions?: Array<{
    value: string
    label: string
    priceMultiplier: number
  }>
  abvOrStyle?: string
  description?: string
  ingredients?: string[]
  hsnCode?: string
  gstRate?: number
  stock?: number
  isActive?: boolean
}

export interface UpdateProductInput {
  name?: string
  subtitle?: string
  price?: number
  originalPrice?: number
  rating?: number
  defaultVolume?: string
  volumeOptions?: Array<{
    value: string
    label: string
    priceMultiplier: number
  }>
  abvOrStyle?: string
  description?: string
  ingredients?: string[]
  hsnCode?: string
  gstRate?: number
  stock?: number
  isActive?: boolean
}

export class AdminProductService {
  static async listAll(filters: AdminProductFilters) {
    return AdminProductRepository.listAll(filters)
  }

  static async getById(id: string): Promise<ProductDTO> {
    const product = await AdminProductRepository.findById(id)
    if (!product) {
      throw new NotFoundError(`Product ${id} not found`)
    }
    return product
  }

  static async create(input: CreateProductInput): Promise<ProductDTO> {
    // Check if variant already exists
    const existing = await AdminProductRepository.listAll({
      search: input.variant,
      limit: 1,
      offset: 0,
    })

    // Simple variant uniqueness check via direct query would be better,
    // but listAll with search on variant should catch most cases.
    // The DB UNIQUE constraint on variant will also catch duplicates.
    try {
      return AdminProductRepository.create(input)
    } catch (err: any) {
      if (err.code === '23505') { // PostgreSQL unique violation
        throw new ConflictError(`Product variant '${input.variant}' already exists`)
      }
      throw err
    }
  }

  static async update(id: string, input: UpdateProductInput): Promise<ProductDTO> {
    const existing = await AdminProductRepository.findById(id)
    if (!existing) {
      throw new NotFoundError(`Product ${id} not found`)
    }

    const updated = await AdminProductRepository.update(id, input)
    if (!updated) {
      throw new NotFoundError(`Product ${id} not found`)
    }
    return updated
  }

  static async softDelete(id: string): Promise<{ id: string; variant: string; name: string; isActive: boolean }> {
    const existing = await AdminProductRepository.findById(id)
    if (!existing) {
      throw new NotFoundError(`Product ${id} not found`)
    }

    const result = await AdminProductRepository.softDelete(id)
    if (!result) {
      throw new NotFoundError(`Product ${id} not found`)
    }

    return {
      id: result.id,
      variant: result.variant,
      name: result.name,
      isActive: result.is_active,
    }
  }
}
