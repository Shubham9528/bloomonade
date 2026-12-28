import { BaseRepository } from './base.repository'
import type { ProductDTO } from '../types'

export class ProductRepository extends BaseRepository {
  static async findAll(): Promise<ProductDTO[]> {
    const result = await this.query(
      `SELECT
        p.id,
        p.variant,
        p.name,
        p.subtitle,
        p.price,
        p.original_price as "originalPrice",
        p.rating,
        p.default_volume as "defaultVolume",
        p.volume_options as "volumeOptions",
        p.abv_or_style as "abvOrStyle",
        p.description,
        p.ingredients
      FROM products p
      WHERE p.is_active = TRUE
      ORDER BY p.created_at DESC`
    )
    return result.rows.map((row: any) => ({
      id: row.id,
      variant: row.variant,
      name: row.name,
      subtitle: row.subtitle,
      price: row.price,
      originalPrice: row.originalPrice,
      rating: row.rating,
      defaultVolume: row.defaultVolume,
      volumeOptions: row.volumeOptions ?? [],
      abvOrStyle: row.abvOrStyle,
      description: row.description,
      ingredients: row.ingredients ?? [],
      images: [],
    }))
  }

  static async findByVariant(variant: string): Promise<ProductDTO | null> {
    const productResult = await this.query(
      `SELECT
        p.id,
        p.variant,
        p.name,
        p.subtitle,
        p.price,
        p.original_price as "originalPrice",
        p.rating,
        p.default_volume as "defaultVolume",
        p.volume_options as "volumeOptions",
        p.abv_or_style as "abvOrStyle",
        p.description,
        p.ingredients
      FROM products p
      WHERE p.variant = $1 AND p.is_active = TRUE`,
      [variant],
    )

    if (productResult.rows.length === 0) return null

    const row = productResult.rows[0]
    const product: ProductDTO = {
      id: row.id,
      variant: row.variant,
      name: row.name,
      subtitle: row.subtitle,
      price: row.price,
      originalPrice: row.originalPrice,
      rating: row.rating,
      defaultVolume: row.defaultVolume,
      volumeOptions: row.volumeOptions ?? [],
      abvOrStyle: row.abvOrStyle,
      description: row.description,
      ingredients: row.ingredients ?? [],
      images: [],
    }

    const imagesResult = await this.query(
      `SELECT image_url as "imageUrl", role, alt_text as "altText", sort_order as "sortOrder"
       FROM product_images
       WHERE product_id = $1
       ORDER BY sort_order ASC, created_at ASC`,
      [product.id],
    )

    product.images = imagesResult.rows.map((img: any) => ({
      imageUrl: img.imageUrl,
      role: img.role,
      altText: img.altText,
      sortOrder: img.sortOrder,
    }))

    return product
  }
}
