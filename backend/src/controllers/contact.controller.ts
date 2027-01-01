import type { Request, Response, NextFunction } from 'express'
import { asyncHandler } from '../middleware/error.handler'
import { ContactService } from '../services/contact.service'

export class ContactController {
  static submitContact = asyncHandler(async (req: Request, res: Response) => {
    const { name, email, topic, message } = req.body

    const result = await ContactService.submitContact({
      name,
      email,
      topic,
      message,
    })

    res.status(201).json({
      status: 'success',
      message: 'Message sent successfully',
      data: result,
    })
  })

  static getContactByReferenceId = asyncHandler(async (req: Request, res: Response) => {
    const { referenceId } = req.params

    const contact = await ContactService.getContactByReferenceId(referenceId)
    if (!contact) {
      res.status(404).json({
        status: 'error',
        message: 'Contact inquiry not found',
      })
      return
    }

    res.json({
      status: 'success',
      message: 'Contact inquiry fetched successfully',
      data: { contact },
    })
  })

  static listAllContacts = asyncHandler(async (req: Request, res: Response) => {
    const limit = req.query.limit ? Number(req.query.limit) : 50
    const offset = req.query.offset ? Number(req.query.offset) : 0
    const topic = req.query.topic as string | undefined

    const contacts = await ContactService.listAllContacts({ limit, offset, topic })
    res.json({
      status: 'success',
      message: 'Contact inquiries fetched successfully',
      data: { contacts, limit, offset },
    })
  })
}
