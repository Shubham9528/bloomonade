import type { Request, Response, NextFunction } from 'express'
import type { CheckPincodeResult } from '../types'
import { successResponse } from '../utils/response'
import { PincodeService } from '../services/pincode.service'
import { asyncHandler } from '../middleware/error.handler'

export class PincodeController {
  static checkPincode = asyncHandler(async (req: Request, res: Response) => {
    const { pincode } = req.query
    if (!pincode || typeof pincode !== 'string') {
      res.status(400).json({
        status: 'error',
        message: 'pincode query parameter is required',
      })
      return
    }

    const result: CheckPincodeResult = await PincodeService.checkPincode(pincode)
    const statusCode = result.available ? 200 : 400
    res.status(statusCode).json(successResponse(result))
  })
}
