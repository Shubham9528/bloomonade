import { Router } from 'express'
import { z } from 'zod'
import { PincodeController } from '../controllers/pincode.controller'
import { validate } from '../middleware/validation.middleware'

const router: Router = Router()

const checkPincodeQuerySchema = z.object({
  pincode: z.string().regex(/^\d{6}$/, 'Pincode must be a 6-digit number'),
})

router.get(
  '/check',
  validate({ query: checkPincodeQuerySchema }),
  PincodeController.checkPincode,
)

export default router
