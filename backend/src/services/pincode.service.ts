import type { CheckPincodeResult, PincodeZoneDTO } from '../types'
import { PincodeRepository } from '../repositories/pincode.repository'
import { ConflictError, NotFoundError } from '../utils/errors'

export class PincodeService {
  static async checkPincode(rawPincode: string): Promise<CheckPincodeResult> {
    return PincodeRepository.checkPincode(rawPincode)
  }

  static async listPincodeZones({
    limit = 50,
    offset = 0,
  }: { limit?: number; offset?: number } = {}): Promise<PincodeZoneDTO[]> {
    return PincodeRepository.listAll({ limit, offset })
  }

  static async createPincodeZone(data: {
    pincodePrefix: string
    zone: 'metro' | 'non-metro' | 'unserviceable'
    regionLabel: string
    deliveryFee: number
    estimatedDelivery?: string
    isActive?: boolean
  }): Promise<PincodeZoneDTO> {
    const existing = await PincodeRepository.findByPrefix(data.pincodePrefix)
    if (existing) {
      throw new ConflictError(`A pincode zone with prefix ${data.pincodePrefix} already exists.`)
    }

    return PincodeRepository.create(data)
  }

  static async updatePincodeZone(
    id: string,
    data: {
      pincodePrefix?: string
      zone?: 'metro' | 'non-metro' | 'unserviceable'
      regionLabel?: string
      deliveryFee?: number
      estimatedDelivery?: string
      isActive?: boolean
    },
  ): Promise<PincodeZoneDTO> {
    const existing = await PincodeRepository.findById(id)
    if (!existing) {
      throw new NotFoundError('Pincode zone not found.')
    }

    if (data.pincodePrefix !== undefined && data.pincodePrefix !== existing.pincodePrefix) {
      const conflict = await PincodeRepository.findByPrefix(data.pincodePrefix)
      if (conflict) {
        throw new ConflictError(`A pincode zone with prefix ${data.pincodePrefix} already exists.`)
      }
    }

    const updated = await PincodeRepository.updateById(id, data)
    if (!updated) {
      throw new NotFoundError('Pincode zone not found.')
    }
    return updated
  }

  static async deactivatePincodeZone(id: string): Promise<PincodeZoneDTO> {
    const existing = await PincodeRepository.findById(id)
    if (!existing) {
      throw new NotFoundError('Pincode zone not found.')
    }

    const deactivated = await PincodeRepository.deactivateById(id)
    if (!deactivated) {
      throw new NotFoundError('Pincode zone not found.')
    }
    return deactivated
  }
}
