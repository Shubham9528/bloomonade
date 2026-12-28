import type { Request, Response, NextFunction } from 'express'
import { verifyToken } from '../utils/jwt'
import { AppError } from '../utils/errors'

interface AuthenticatedRequest extends Request {
  admin?: {
    adminId: string
    email: string
    role: string
  }
}

export function adminAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next(new AppError('Missing or invalid Authorization header', 401))
    return
  }

  const token = authHeader.substring(7)
  const payload = verifyToken(token)

  if (!payload) {
    next(new AppError('Invalid or expired token', 401))
    return
  }

  req.admin = {
    adminId: payload.adminId,
    email: payload.email,
    role: payload.role,
  }

  next()
}

export { AuthenticatedRequest }
