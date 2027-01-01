import { ContactRepository } from '../repositories/contact.repository'
import { generateContactReferenceId } from '../utils/referenceId'
import { ConflictError } from '../utils/errors'

export interface ContactSubmissionInput {
  name: string
  email: string
  topic: string
  message: string
}

export interface ContactSubmissionResult {
  referenceId: string
  name: string
  email: string
  topic: string
  messagePreview: string
}

export class ContactService {
  static async submitContact(input: ContactSubmissionInput): Promise<ContactSubmissionResult> {
    const { name, email, topic, message } = input

    // Validate
    if (!name || name.trim().length < 2) {
      throw new ConflictError('Please enter your name (at least 2 characters).')
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email.trim())) {
      throw new ConflictError('Please enter a valid email address.')
    }

    if (!message || message.trim().length < 10) {
      throw new ConflictError('Please write a short message (at least 10 characters).')
    }

    const validTopics = [
      'Order & Delivery Support',
      'Wholesale & Cafes',
      'Events & Gifting',
      'Press & Collaborations',
      'General Question',
    ]

    if (!validTopics.includes(topic)) {
      throw new ConflictError('Invalid topic selected.')
    }

    // Generate unique reference ID
    let referenceId: string
    let existing: any
    do {
      referenceId = generateContactReferenceId()
      existing = await ContactRepository.findByReferenceId(referenceId)
    } while (existing)

    // Store in database
    const contact = await ContactRepository.create({
      referenceId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      topic,
      message: message.trim(),
    })

    // TODO: Send email notification to support team
    // Provider TBD (Resend / SendGrid / Nodemailer + SMTP)
    // eslint-disable-next-line no-console
    console.log(`[CONTACT] New contact submission: ${referenceId} — ${topic} from ${email}`)

    return {
      referenceId: contact.referenceId,
      name: contact.name,
      email: contact.email,
      topic: contact.topic,
      messagePreview:
        contact.message.length > 90
          ? `${contact.message.slice(0, 87)}...`
          : contact.message,
    }
  }

  static async getContactByReferenceId(referenceId: string) {
    return ContactRepository.findByReferenceId(referenceId)
  }

  static async listAllContacts({
    limit = 50,
    offset = 0,
    topic,
  }: {
    limit?: number
    offset?: number
    topic?: string
  } = {}) {
    return ContactRepository.listAll({ limit, offset, topic })
  }
}
