import { Router } from 'express'
import { z } from 'zod'
import { ProductController } from '../controllers/product.controller'
import { validate } from '../middleware/validation.middleware'

const router: Router = Router()

const getProductByVariantParamsSchema = z.object({
  variant: z.string().min(1),
})

router.get(
  '/',
  ProductController.getAllProducts,
)

router.get(
  '/:variant',
  validate({ params: getProductByVariantParamsSchema }),
  ProductController.getProductByVariant,
)

export default router
