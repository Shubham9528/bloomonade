import type { Request, Response } from 'express'
import type { CheckPincodeResult, PincodeZoneDTO } from '../types'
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

  static listPincodeZones = asyncHandler(async (req: Request, res: Response) => {
    const limit = req.query.limit ? Number(req.query.limit) : 50
    const offset = req.query.offset ? Number(req.query.offset) : 0

    const zones: PincodeZoneDTO[] = await PincodeService.listPincodeZones({ limit, offset })
    res.json({
      status: 'success',
      message: 'Pincode zones fetched successfully',
      data: { zones, limit, offset },
    })
  })

  static createPincodeZone = asyncHandler(async (req: Request, res: Response) => {
    const zone: PincodeZoneDTO = await PincodeService.createPincodeZone(req.body)
    res.status(201).json({
      status: 'success',
      message: 'Pincode zone created successfully',
      data: { zone },
    })
  })

  static updatePincodeZone = asyncHandler(async (req: Request, res: Response) => {
    const zone: PincodeZoneDTO = await PincodeService.updatePincodeZone(req.params.id, req.body)
    res.json({
      status: 'success',
      message: 'Pincode zone updated successfully',
      data: { zone },
    })
  })

  static deactivatePincodeZone = asyncHandler(async (req: Request, res: Response) => {
    const zone: PincodeZoneDTO = await PincodeService.deactivatePincodeZone(req.params.id)
    res.json({
      status: 'success',
      message: 'Pincode zone deactivated successfully',
      data: { zone },
    })
  })
}
