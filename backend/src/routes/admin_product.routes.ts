import { Router } from 'express'
import { z } from 'zod'
import { AdminProductController } from '../controllers/admin_product.controller'
import { validate } from '../middleware/validation.middleware'
import { adminAuth } from '../middleware/admin.auth'
import { adminRole } from '../middleware/admin.role'

const router = Router()

// All admin product routes require authentication
router.use(adminAuth)

const listProductsQuerySchema = z.object({
  search: z.string().optional(),
  is_active: z.string().optional().transform((val) => (val === 'true' ? true : val === 'false' ? false : undefined)),
  limit: z.string().optional().transform((val) => (val ? Number(val) : 20)),
  offset: z.string().optional().transform((val) => (val ? Number(val) : 0)),
})

const createProductSchema = z.object({
  variant: z.string().min(1, 'Variant is required'),
  name: z.string().min(1, 'Name is required'),
  subtitle: z.string().optional(),
  price: z.number().positive('Price must be positive'),
  originalPrice: z.number().positive('Original price must be positive'),
  rating: z.number().min(1).max(5).optional().default(5),
  defaultVolume: z.string().min(1, 'Default volume is required'),
  volumeOptions: z
    .array(
      z.object({
        value: z.string().min(1),
        label: z.string().min(1),
        priceMultiplier: z.number().positive(),
      }),
    )
    .optional(),
  abvOrStyle: z.string().optional(),
  description: z.string().optional(),
  ingredients: z.array(z.string()).optional(),
  hsnCode: z.string().optional(),
  gstRate: z.number().optional(),
  stock: z.number().int().nonnegative().optional().default(0),
  isActive: z.boolean().optional().default(true),
})

const updateProductSchema = z.object({
  name: z.string().min(1).optional(),
  subtitle: z.string().optional(),
  price: z.number().positive().optional(),
  originalPrice: z.number().positive().optional(),
  rating: z.number().min(1).max(5).optional(),
  defaultVolume: z.string().min(1).optional(),
  volumeOptions: z
    .array(
      z.object({
        value: z.string().min(1),
        label: z.string().min(1),
        priceMultiplier: z.number().positive(),
      }),
    )
    .optional(),
  abvOrStyle: z.string().optional(),
  description: z.string().optional(),
  ingredients: z.array(z.string()).optional(),
  hsnCode: z.string().optional(),
  gstRate: z.number().optional(),
  stock: z.number().int().nonnegative().optional(),
  isActive: z.boolean().optional(),
})

router.get(
  '/',
  validate({ query: listProductsQuerySchema }),
  AdminProductController.listAll,
)

router.get(
  '/:id',
  AdminProductController.getById,
)

router.post(
  '/',
  adminRole(['admin']), // Only admin role can create products
  validate({ body: createProductSchema }),
  AdminProductController.create,
)

router.put(
  '/:id',
  adminRole(['admin']), // Only admin role can update products
  validate({ body: updateProductSchema }),
  AdminProductController.update,
)

router.delete(
  '/:id',
  adminRole(['admin']), // Only admin role can deactivate products
  AdminProductController.softDelete,
)

export default router
