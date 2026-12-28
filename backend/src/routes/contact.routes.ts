import { Router } from 'express'
import { z } from 'zod'
import { ContactController } from '../controllers/contact.controller'
import { validate } from '../middleware/validation.middleware'

const router = Router()

const submitContactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  topic: z.string().min(1, 'Topic is required'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

router.post(
  '/',
  validate({ body: submitContactSchema }),
  ContactController.submitContact,
)

router.get(
  '/:referenceId',
  ContactController.getContactByReferenceId,
)

router.get(
  '/',
  ContactController.listAllContacts,
)

export default router
