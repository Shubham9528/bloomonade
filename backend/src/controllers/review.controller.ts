import type { Request, Response, NextFunction } from 'express'
import { asyncHandler } from '../middleware/error.handler'
import { ReviewService } from '../services/review.service'

export class ReviewController {
  static submitReview = asyncHandler(async (req: Request, res: Response) => {
    const { productId, variant, reviewerName, rating, comment } = req.body

    const review = await ReviewService.submitReview({
      productId,
      variant,
      reviewerName,
      rating,
      comment,
    })

    res.status(201).json({
      status: 'success',
      message: 'Review submitted successfully',
      data: { review },
    })
  })

  static listReviews = asyncHandler(async (req: Request, res: Response) => {
    const filters = {
      productId: req.query.productId as string | undefined,
      rating: req.query.rating ? Number(req.query.rating) : undefined,
      sortBy: (req.query.sortBy as 'recent' | 'highest' | 'lowest') || 'recent',
      page: req.query.page ? Number(req.query.page) : 1,
      limit: req.query.limit ? Number(req.query.limit) : 10,
    }

    const result = await ReviewService.listReviews(filters)
    res.json({
      status: 'success',
      message: 'Reviews fetched successfully',
      data: result,
    })
  })

  static getReviewById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params
    const review = await ReviewService.getReviewById(id)
    res.json({
      status: 'success',
      message: 'Review fetched successfully',
      data: { review },
    })
  })

  static updateReview = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params
    const { isVerified, comment, reviewerName } = req.body

    const review = await ReviewService.updateReview(id, {
      isVerified,
      comment,
      reviewerName,
    })

    res.json({
      status: 'success',
      message: 'Review updated successfully',
      data: { review },
    })
  })

  static deleteReview = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params
    await ReviewService.deleteReview(id)
    res.json({
      status: 'success',
      message: 'Review deleted successfully',
      data: { id },
    })
  })
}
