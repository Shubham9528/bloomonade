import type { CheckPincodeResult } from '../types'
import { PincodeRepository } from '../repositories/pincode.repository'

export class PincodeService {
  static async checkPincode(rawPincode: string): Promise<CheckPincodeResult> {
    return PincodeRepository.checkPincode(rawPincode)
  }
}
