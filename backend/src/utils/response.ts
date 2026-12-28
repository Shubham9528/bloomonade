import type { ApiResponse } from '../types'

export function successResponse<T>(
  data: T,
  message?: string,
): ApiResponse<T> {
  const response: ApiResponse<T> = { status: 'success', data }
  if (message) response.message = message
  return response
}

export function errorResponse(
  message: string,
  errors?: Record<string, string>[],
): ApiResponse<null> {
  const response: ApiResponse<null> = { status: 'error', message }
  if (errors) response.errors = errors
  return response
}
