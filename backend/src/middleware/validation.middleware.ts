import type { Request, Response, NextFunction } from 'express'
import type { ZodSchema, ZodTypeAny } from 'zod'
import { ValidationError } from '../utils/errors'

interface ValidationSchema {
  body?: ZodTypeAny
  query?: ZodTypeAny
  params?: ZodTypeAny
}

export function validate(schema: ValidationSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const errors: Record<string, string>[] = []

    const validateSource = (source: Record<string, unknown>, schema?: ZodTypeAny, name: string = 'body') => {
      if (!schema) return
      const result = schema.safeParse(source)
      if (!result.success) {
        for (const issue of result.error.issues) {
          const path = issue.path.join('.')
          errors.push({ [name]: `${path}: ${issue.message}` })
        }
      }
    }

    validateSource(req.body, schema.body, 'body')
    validateSource(req.query, schema.query, 'query')
    validateSource(req.params, schema.params, 'params')

    if (errors.length > 0) {
      throw new ValidationError('Validation failed', errors)
    }

    next()
  }
}
