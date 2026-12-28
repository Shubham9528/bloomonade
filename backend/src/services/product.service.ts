import type { ProductDTO } from '../types'
import { ProductRepository } from '../repositories/product.repository'
import { NotFoundError } from '../utils/errors'

export class ProductService {
  static async getAllProducts(): Promise<ProductDTO[]> {
    return ProductRepository.findAll()
  }

  static async getProductByVariant(variant: string): Promise<ProductDTO> {
    const product = await ProductRepository.findByVariant(variant)
    if (!product) {
      throw new NotFoundError(`Product with variant '${variant}' not found`)
    }
    return product
  }
}
