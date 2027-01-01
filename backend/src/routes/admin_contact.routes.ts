import { Router } from 'express'
import { z } from 'zod'
import { ContactController } from '../controllers/contact.controller'
import { validate } from '../middleware/validation.middleware'
import { adminAuth } from '../middleware/admin.auth'

const router = Router()

// All admin contact routes require authentication (admin + staff can read)
router.use(adminAuth)

const listContactsQuerySchema = z.object({
  topic: z.string().optional(),
  limit: z.string().optional().transform((val) => (val ? Number(val) : 50)),
  offset: z.string().optional().transform((val) => (val ? Number(val) : 0)),
})

router.get(
  '/',
  validate({ query: listContactsQuerySchema }),
  ContactController.listAllContacts,
)

router.get(
  '/:referenceId',
  ContactController.getContactByReferenceId,
)

export default router
