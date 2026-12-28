import type { Request, Response, NextFunction } from 'express'
import { asyncHandler } from '../middleware/error.handler'
import { PRService } from '../services/pr.service'
import { AuthenticatedRequest } from '../middleware/admin.auth'

export class PRController {
  /**
   * Public: submit a PR / creator application.
   */
  static submitPRApplication = asyncHandler(async (req: Request, res: Response) => {
    const result = await PRService.submitPRApplication(req.body)

    res.status(201).json({
      status: 'success',
      message: 'PR application submitted successfully',
      data: result,
    })
  })

  /**
   * Admin/Staff: list all PR applications (optional ?status filter).
   */
  static listPRApplications = asyncHandler(async (req: Request, res: Response) => {
    const status = req.query.status as string | undefined
    const limit = req.query.limit ? Number(req.query.limit) : 50
    const offset = req.query.offset ? Number(req.query.offset) : 0

    const applications = await PRService.listPRApplications({ status, limit, offset })

    res.json({
      status: 'success',
      message: 'PR applications fetched successfully',
      data: { applications, limit, offset },
    })
  })

  /**
   * Admin/Staff: get a single PR application by ID.
   */
  static getPRApplicationById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params

    const application = await PRService.getPRApplicationById(id)

    res.json({
      status: 'success',
      message: 'PR application fetched successfully',
      data: { application },
    })
  })

  /**
   * Admin only: update a PR application's status (shortlist / approve / reject).
   */
  static updatePRApplicationStatus = asyncHandler(
    async (req: Request, res: Response) => {
      const { id } = req.params
      const { status, reviewNotes } = req.body
      const reviewedBy = (req as AuthenticatedRequest).admin?.adminId

      const updated = await PRService.updatePRApplicationStatus(id, {
        status,
        reviewNotes,
        reviewedBy,
      })

      res.json({
        status: 'success',
        message: `PR application ${status} successfully`,
        data: { application: updated },
      })
    },
  )
}
