import type { Request, Response, NextFunction } from 'express'
import type { ApiResponse } from '../types'
import { AppError, ValidationError } from '../utils/errors'
import { errorResponse } from '../utils/response'
import pino from 'pino'

const logger = pino({ level: process.env.NODE_ENV === 'production' ? 'info' : 'debug' })

export interface ErrorResponseBody {
  status: 'error'
  message: string
  errors?: Record<string, string>[]
}

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}

export function errorHandler(
  err: Error | AppError,
  _req: Request,
  res: Response<ApiResponse<null> | ErrorResponseBody>,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
) {
  let statusCode = 500
  let message = 'Internal server error'
  let errors: Record<string, string>[] | undefined

  if (err instanceof AppError) {
    statusCode = err.statusCode
    message = err.message
    if (err instanceof ValidationError) {
      errors = err.errors
    }
  } else {
    message = err.message || 'Internal server error'
  }

  const isProduction = process.env.NODE_ENV === 'production'

  logger.error({
    status: statusCode,
    message,
    stack: isProduction ? undefined : err.stack,
    errors,
  })

  res.status(statusCode).json(
    errorResponse(message, errors),
  )
}

export { logger }
