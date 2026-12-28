import type { Request, Response, NextFunction } from 'express'
import { AppError } from '../utils/errors'
import { AuthenticatedRequest } from './admin.auth'

export type AdminRole = 'admin' | 'staff'

export function adminRole(allowedRoles: AdminRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.admin) {
      next(new AppError('Authentication required', 401))
      return
    }

    if (!allowedRoles.includes(req.admin.role as AdminRole)) {
      next(new AppError('Insufficient permissions', 403))
      return
    }

    next()
  }
}
