import { BaseRepository } from './base.repository'

export interface ReviewDTO {
  id: string
  productId: string
  variant: string
  reviewerName: string
  rating: number
  comment: string
  isVerified: boolean
  createdAt: string
  updatedAt: string
}

export interface CreateReviewInput {
  productId: string
  variant: string
  reviewerName: string
  rating: number
  comment: string
}

export interface UpdateReviewInput {
  isVerified?: boolean
  comment?: string
  reviewerName?: string
}

export interface ListReviewsFilters {
  productId?: string
  rating?: number
  sortBy?: 'recent' | 'highest' | 'lowest'
  page?: number
  limit?: number
}

export interface ListReviewsResult {
  reviews: ReviewDTO[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export class ReviewRepository extends BaseRepository {
  static async create(input: CreateReviewInput) {
    const result = await this.query(
      `INSERT INTO reviews (
        product_id, variant, reviewer_name, rating, comment, is_verified
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, product_id as "productId", variant, reviewer_name as "reviewerName",
              rating, comment, is_verified as "isVerified",
              created_at as "createdAt", updated_at as "updatedAt"`,
      [
        input.productId,
        input.variant,
        input.reviewerName,
        input.rating,
        input.comment,
        true, // is_verified defaults to true
      ],
    )
    return result.rows[0] as ReviewDTO
  }

  static async findById(id: string) {
    const result = await this.query(
      `SELECT id, product_id as "productId", variant, reviewer_name as "reviewerName",
              rating, comment, is_verified as "isVerified",
              created_at as "createdAt", updated_at as "updatedAt"
       FROM reviews
       WHERE id = $1`,
      [id],
    )
    return result.rows[0] as ReviewDTO | null
  }

  static async listAll(filters: ListReviewsFilters): Promise<ListReviewsResult> {
    const { productId, rating, sortBy = 'recent', page = 1, limit = 10 } = filters

    const conditions: string[] = []
    const values: unknown[] = []
    let paramIdx = 1

    if (productId) {
      conditions.push(`product_id = $${paramIdx++}`)
      values.push(productId)
    }

    if (rating !== undefined) {
      conditions.push(`rating = $${paramIdx++}`)
      values.push(rating)
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    // Order by
    let orderBy = 'created_at DESC'
    if (sortBy === 'highest') {
      orderBy = 'rating DESC, created_at DESC'
    } else if (sortBy === 'lowest') {
      orderBy = 'rating ASC, created_at DESC'
    }

    const offset = (page - 1) * limit

    const result = await this.query(
      `SELECT id, product_id as "productId", variant, reviewer_name as "reviewerName",
              rating, comment, is_verified as "isVerified",
              created_at as "createdAt", updated_at as "updatedAt"
       FROM reviews
       ${whereClause}
       ORDER BY ${orderBy}
       LIMIT $${paramIdx++} OFFSET $${paramIdx++}`,
      [...values, limit, offset],
    )

    const countResult = await this.query(
      `SELECT COUNT(*)::int FROM reviews ${whereClause}`,
      values,
    )

    const total = countResult.rows[0].count
    const totalPages = Math.ceil(total / limit)

    return {
      reviews: result.rows as ReviewDTO[],
      total,
      page,
      limit,
      totalPages,
    }
  }

  static async update(id: string, input: UpdateReviewInput) {
    const fields: string[] = []
    const values: unknown[] = []
    let paramIdx = 1

    if (input.isVerified !== undefined) {
      fields.push(`is_verified = $${paramIdx++}`)
      values.push(input.isVerified)
    }
    if (input.comment !== undefined) {
      fields.push(`comment = $${paramIdx++}`)
      values.push(input.comment)
    }
    if (input.reviewerName !== undefined) {
      fields.push(`reviewer_name = $${paramIdx++}`)
      values.push(input.reviewerName)
    }

    if (fields.length === 0) {
      return this.findById(id)
    }

    fields.push(`updated_at = now()`)
    values.push(id)

    const result = await this.query(
      `UPDATE reviews SET ${fields.join(', ')} WHERE id = $${paramIdx}
       RETURNING id, product_id as "productId", variant, reviewer_name as "reviewerName",
               rating, comment, is_verified as "isVerified",
               created_at as "createdAt", updated_at as "updatedAt"`,
      values,
    )
    return result.rows[0] as ReviewDTO | null
  }

  static async delete(id: string) {
    const result = await this.query(
      `DELETE FROM reviews WHERE id = $1 RETURNING id`,
      [id],
    )
    return result.rows[0] ?? null
  }
}
