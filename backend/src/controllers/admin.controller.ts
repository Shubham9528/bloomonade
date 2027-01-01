import type { Request, Response, NextFunction } from 'express'
import { asyncHandler } from '../middleware/error.handler'
import { AuthenticatedRequest } from '../middleware/admin.auth'
import { AdminService } from '../services/admin.service'
import type { CompanyDetailsDTO } from '../repositories/company.repository'
import type { AdminUserDTO } from '../repositories/admin.repository'

export class AdminController {
  static login = asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body
    if (!email || !password) {
      res.status(400).json({ status: 'error', message: 'Email and password are required' })
      return
    }

    const result = await AdminService.login({ email, password })
    res.json({
      status: 'success',
      message: 'Admin login successful',
      data: {
        adminId: result.adminId,
        email: result.email,
        role: result.role,
        token: result.token,
      },
    })
  })

  static getCompany = asyncHandler(async (_req: Request, res: Response) => {
    const company = await AdminService.getCompany()
    if (!company) {
      res.status(404).json({
        status: 'error',
        message: 'Company details not found',
      })
      return
    }

    res.json({
      status: 'success',
      message: 'Company details fetched successfully',
      data: { company },
    })
  })

  static updateCompany = asyncHandler(async (req: Request, res: Response) => {
    const company: CompanyDetailsDTO = await AdminService.updateCompany(req.body)
    res.json({
      status: 'success',
      message: 'Company details updated successfully',
      data: { company },
    })
  })

  static listStaff = asyncHandler(async (req: Request, res: Response) => {
    const limit = req.query.limit ? Number(req.query.limit) : 50
    const offset = req.query.offset ? Number(req.query.offset) : 0

    const { staff, total } = await AdminService.listStaff({ limit, offset })
    res.json({
      status: 'success',
      message: 'Staff members fetched successfully',
      data: { staff, total, limit, offset },
    })
  })

  static createStaff = asyncHandler(async (req: Request, res: Response) => {
    const staff: AdminUserDTO = await AdminService.createStaff(req.body)
    res.status(201).json({
      status: 'success',
      message: 'Staff member created successfully',
      data: { staff },
    })
  })

  static updateStaff = asyncHandler(async (req: Request, res: Response) => {
    const staff: AdminUserDTO = await AdminService.updateStaff(req.params.id, req.body)
    res.json({
      status: 'success',
      message: 'Staff member updated successfully',
      data: { staff },
    })
  })

  static deactivateStaff = asyncHandler(async (req: Request, res: Response) => {
    const currentAdminId = (req as AuthenticatedRequest).admin?.adminId
    if (!currentAdminId) {
      res.status(401).json({
        status: 'error',
        message: 'Authentication required',
      })
      return
    }

    const staff: AdminUserDTO = await AdminService.deactivateStaff(req.params.id, currentAdminId)
    res.json({
      status: 'success',
      message: 'Staff member deactivated successfully',
      data: { staff },
    })
  })
}
