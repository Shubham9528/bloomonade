import { ReviewRepository } from '../repositories/review.repository'
import { ProductRepository } from '../repositories/product.repository'
import { NotFoundError, ConflictError } from '../utils/errors'

export class ReviewService {
  static async submitReview(input: {
    productId: string
    variant: string
    reviewerName: string
    rating: number
    comment: string
  }) {
    const { productId, variant, reviewerName, rating, comment } = input

    // Validate rating
    if (!rating || rating < 1 || rating > 5) {
      throw new ConflictError('Rating must be between 1 and 5.')
    }

    // Validate reviewer name
    if (!reviewerName || reviewerName.trim().length < 2) {
      throw new ConflictError('Please enter your name (at least 2 characters).')
    }

    // Validate comment
    if (!comment || comment.trim().length < 6) {
      throw new ConflictError('Please share a brief note (at least 6 characters).')
    }

    // Verify product exists
    const product = await ProductRepository.findByVariant(variant)
    if (!product) {
      throw new NotFoundError(`Product with variant '${variant}' not found`)
    }

    // Create review
    const review = await ReviewRepository.create({
      productId,
      variant,
      reviewerName: reviewerName.trim(),
      rating,
      comment: comment.trim(),
    })

    return review
  }

  static async listReviews(filters: {
    productId?: string
    rating?: number
    sortBy?: 'recent' | 'highest' | 'lowest'
    page?: number
    limit?: number
  }) {
    return ReviewRepository.listAll(filters)
  }

  static async getReviewById(id: string) {
    const review = await ReviewRepository.findById(id)
    if (!review) {
      throw new NotFoundError(`Review ${id} not found`)
    }
    return review
  }

  static async updateReview(id: string, input: {
    isVerified?: boolean
    comment?: string
    reviewerName?: string
  }) {
    const existing = await ReviewRepository.findById(id)
    if (!existing) {
      throw new NotFoundError(`Review ${id} not found`)
    }

    const updated = await ReviewRepository.update(id, input)
    if (!updated) {
      throw new NotFoundError(`Review ${id} not found`)
    }

    return updated
  }

  static async deleteReview(id: string) {
    const existing = await ReviewRepository.findById(id)
    if (!existing) {
      throw new NotFoundError(`Review ${id} not found`)
    }

    await ReviewRepository.delete(id)
    return { id, deleted: true }
  }
}
