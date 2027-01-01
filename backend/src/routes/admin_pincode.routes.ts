import { Router } from 'express'
import { z } from 'zod'
import { PincodeController } from '../controllers/pincode.controller'
import { validate } from '../middleware/validation.middleware'
import { adminAuth } from '../middleware/admin.auth'
import { adminRole } from '../middleware/admin.role'

const router = Router()

// All admin pincode zone routes require authentication (admin + staff can read)
router.use(adminAuth)

const listPincodeZonesQuerySchema = z.object({
  limit: z.string().optional().transform((val) => (val ? Number(val) : 50)),
  offset: z.string().optional().transform((val) => (val ? Number(val) : 0)),
})

router.get(
  '/',
  validate({ query: listPincodeZonesQuerySchema }),
  PincodeController.listPincodeZones,
)

const createPincodeZoneSchema = z.object({
  pincodePrefix: z.string().min(1, 'Pincode prefix is required').max(6),
  zone: z.enum(['metro', 'non-metro', 'unserviceable']),
  regionLabel: z.string().min(1, 'Region label is required'),
  deliveryFee: z.number().nonnegative('Delivery fee must be non-negative').default(0),
  estimatedDelivery: z.string().optional(),
  isActive: z.boolean().default(true),
})

router.post(
  '/',
  validate({ body: createPincodeZoneSchema }),
  adminRole(['admin']), // Only admin role can create zones
  PincodeController.createPincodeZone,
)

const pincodeZoneIdSchema = z.object({
  id: z.string().uuid('Invalid zone ID'),
})

const updatePincodeZoneBodySchema = z.object({
  pincodePrefix: z.string().min(1).max(6).optional(),
  zone: z.enum(['metro', 'non-metro', 'unserviceable']).optional(),
  regionLabel: z.string().min(1).optional(),
  deliveryFee: z.number().nonnegative().optional(),
  estimatedDelivery: z.string().optional(),
  isActive: z.boolean().optional(),
})

router.put(
  '/:id',
  validate({ params: pincodeZoneIdSchema, body: updatePincodeZoneBodySchema }),
  adminRole(['admin']), // Only admin role can update zones
  PincodeController.updatePincodeZone,
)

router.delete(
  '/:id',
  validate({ params: pincodeZoneIdSchema }),
  adminRole(['admin']), // Only admin role can deactivate zones
  PincodeController.deactivatePincodeZone,
)

export default router
