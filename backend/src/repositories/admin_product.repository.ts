import { BaseRepository } from './base.repository'
import type { ProductDTO } from '../types'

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

export class AdminProductRepository extends BaseRepository {
  static async listAll(filters: AdminProductFilters) {
    const { search, isActive, limit = 20, offset = 0 } = filters

    const conditions: string[] = []
    const values: unknown[] = []
    let paramIdx = 1

    if (isActive !== undefined) {
      conditions.push(`is_active = $${paramIdx++}`)
      values.push(isActive)
    }

    if (search) {
      conditions.push(
        `(name ILIKE $${paramIdx} OR variant ILIKE $${paramIdx} OR description ILIKE $${paramIdx})`,
      )
      values.push(`%${search}%`)
      paramIdx++
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    const result = await this.query(
      `SELECT id, variant, name, subtitle, price, original_price as "originalPrice",
              rating, default_volume as "defaultVolume",
              volume_options as "volumeOptions", abv_or_style as "abvOrStyle",
              description, ingredients, hsn_code as "hsnCode",
              gst_rate as "gstRate", stock, is_active as "isActive",
              created_at, updated_at
       FROM products
       ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIdx++} OFFSET $${paramIdx++}`,
      [...values, limit, offset],
    )

    const countResult = await this.query(
      `SELECT COUNT(*)::int FROM products ${whereClause}`,
      values,
    )

    return {
      products: result.rows.map((row: any) => this.mapRowToDTO(row)),
      total: countResult.rows[0].count,
      limit,
      offset,
    }
  }

  static async findById(id: string) {
    const result = await this.query(
      `SELECT id, variant, name, subtitle, price, original_price as "originalPrice",
              rating, default_volume as "defaultVolume",
              volume_options as "volumeOptions", abv_or_style as "abvOrStyle",
              description, ingredients, hsn_code as "hsnCode",
              gst_rate as "gstRate", stock, is_active as "isActive",
              created_at, updated_at
       FROM products
       WHERE id = $1`,
      [id],
    )

    if (result.rows.length === 0) return null

    const product = this.mapRowToDTO(result.rows[0])

    // Fetch images
    const imagesResult = await this.query(
      `SELECT image_url as "imageUrl", role, alt_text as "altText", sort_order as "sortOrder"
       FROM product_images
       WHERE product_id = $1
       ORDER BY sort_order ASC, created_at ASC`,
      [id],
    )

    product.images = imagesResult.rows.map((img: any) => ({
      imageUrl: img.imageUrl,
      role: img.role,
      altText: img.altText,
      sortOrder: img.sortOrder,
    }))

    return product
  }

  static async create(input: CreateProductInput) {
    const result = await this.query(
      `INSERT INTO products (
        variant, name, subtitle, price, original_price, rating,
        default_volume, volume_options, abv_or_style, description,
        ingredients, hsn_code, gst_rate, stock, is_active
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15
      ) RETURNING id, variant, name, subtitle, price, original_price as "originalPrice",
              rating, default_volume as "defaultVolume",
              volume_options as "volumeOptions", abv_or_style as "abvOrStyle",
              description, ingredients, hsn_code as "hsnCode",
              gst_rate as "gstRate", stock, is_active as "isActive",
              created_at, updated_at`,
      [
        input.variant,
        input.name,
        input.subtitle ?? null,
        input.price,
        input.originalPrice,
        input.rating ?? 5,
        input.defaultVolume,
        JSON.stringify(input.volumeOptions ?? []),
        input.abvOrStyle ?? null,
        input.description ?? null,
        input.ingredients ?? [],
        input.hsnCode ?? null,
        input.gstRate ?? 5.00,
        input.stock ?? 0,
        input.isActive ?? true,
      ],
    )

    return this.mapRowToDTO(result.rows[0])
  }

  static async update(id: string, input: UpdateProductInput) {
    const fields: string[] = []
    const values: unknown[] = []
    let paramIdx = 1

    const setField = (dbColumn: string, value: unknown) => {
      if (value !== undefined) {
        fields.push(`${dbColumn} = $${paramIdx++}`)
        values.push(value)
      }
    }

    setField('name', input.name)
    setField('subtitle', input.subtitle)
    setField('price', input.price)
    setField('original_price', input.originalPrice)
    setField('rating', input.rating)
    setField('default_volume', input.defaultVolume)
    setField('volume_options', input.volumeOptions ? JSON.stringify(input.volumeOptions) : undefined)
    setField('abv_or_style', input.abvOrStyle)
    setField('description', input.description)
    setField('ingredients', input.ingredients ? JSON.stringify(input.ingredients) : undefined)
    setField('hsn_code', input.hsnCode)
    setField('gst_rate', input.gstRate)
    setField('stock', input.stock)
    setField('is_active', input.isActive)

    if (fields.length === 0) {
      // No fields to update, return existing
      return this.findById(id)
    }

    fields.push(`updated_at = now()`)
    values.push(id)

    const result = await this.query(
      `UPDATE products SET ${fields.join(', ')} WHERE id = $${paramIdx} RETURNING id, variant, name, subtitle,
              price, original_price as "originalPrice", rating, default_volume as "defaultVolume",
              volume_options as "volumeOptions", abv_or_style as "abvOrStyle",
              description, ingredients, hsn_code as "hsnCode",
              gst_rate as "gstRate", stock, is_active as "isActive",
              created_at, updated_at`,
      values,
    )

    if (result.rows.length === 0) return null
    return this.mapRowToDTO(result.rows[0])
  }

  static async softDelete(id: string) {
    const result = await this.query(
      `UPDATE products SET is_active = FALSE, updated_at = now() WHERE id = $1 RETURNING id, variant, name, is_active`,
      [id],
    )
    return result.rows[0] ?? null
  }

  private static mapRowToDTO(row: any): ProductDTO {
    return {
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
  }
}
