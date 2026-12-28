import type { Request, Response, NextFunction } from 'express'
import { asyncHandler } from '../middleware/error.handler'
import { AdminService } from '../services/admin.service'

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
}
