import { PRRepository } from '../repositories/pr.repository'
import { generatePRReferenceId } from '../utils/referenceId'
import { NotFoundError, ConflictError } from '../utils/errors'

export interface PRSubmissionInput {
  creatorName: string
  creatorEmail: string
  creatorPhone?: string
  socialMediaHandles?: Record<string, string>
  followerCount?: number
  category?: string
  message: string
}

export interface PRSubmissionResult {
  referenceId: string
  creatorName: string
  creatorEmail: string
  status: string
}

export interface PRUpdateStatusInput {
  status: string
  reviewNotes?: string
  reviewedBy?: string
}

export class PRService {
  static readonly VALID_STATUSES = ['pending', 'shortlisted', 'approved', 'rejected'] as const

  /**
   * Submit a new PR / creator application (public).
   * Generates a BLM-PR-XXXXXX reference ID and saves with status 'pending'.
   */
  static async submitPRApplication(input: PRSubmissionInput): Promise<PRSubmissionResult> {
    const { creatorName, creatorEmail, message } = input

    if (!creatorName || creatorName.trim().length < 2) {
      throw new ConflictError('Please enter your name (at least 2 characters).')
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(creatorEmail.trim())) {
      throw new ConflictError('Please enter a valid email address.')
    }

    if (!message || message.trim().length < 10) {
      throw new ConflictError('Please write a short message (at least 10 characters).')
    }

    // Generate a unique reference ID
    let referenceId: string
    let existing: any
    do {
      referenceId = generatePRReferenceId()
      existing = await PRRepository.findByReferenceId(referenceId)
    } while (existing)

    const pr = await PRRepository.create({
      referenceId,
      creatorName: creatorName.trim(),
      creatorEmail: creatorEmail.trim().toLowerCase(),
      creatorPhone: input.creatorPhone?.trim(),
      socialMediaHandles: input.socialMediaHandles,
      followerCount: input.followerCount,
      category: input.category?.trim(),
      message: message.trim(),
    })

    // TODO: Send notification to admin team about new PR application
    // Provider TBD (Resend / SendGrid / Nodemailer + SMTP)
    // eslint-disable-next-line no-console
    console.log(`[PR] New creator application: ${referenceId} — ${creatorName} <${creatorEmail}>`)

    return {
      referenceId: pr.referenceId,
      creatorName: pr.creatorName,
      creatorEmail: pr.creatorEmail,
      status: pr.status,
    }
  }

  /**
   * List all PR applications (admin/staff). Optionally filter by status.
   */
  static async listPRApplications({
    status,
    limit,
    offset,
  }: {
    status?: string
    limit?: number
    offset?: number
  }) {
    if (status && !PRService.VALID_STATUSES.includes(status as any)) {
      throw new ConflictError(
        `Invalid status. Must be one of: ${PRService.VALID_STATUSES.join(', ')}`,
      )
    }

    return PRRepository.listAll({ status, limit, offset })
  }

  /**
   * Get a single PR application by ID (admin/staff).
   */
  static async getPRApplicationById(id: string) {
    const pr = await PRRepository.findById(id)
    if (!pr) {
      throw new NotFoundError(`PR application ${id} not found`)
    }
    return pr
  }

  /**
   * Update a PR application's status (admin only).
   * Status: pending | shortlisted | approved | rejected
   */
  static async updatePRApplicationStatus(
    id: string,
    input: PRUpdateStatusInput,
  ) {
    const { status, reviewNotes, reviewedBy } = input

    if (!PRService.VALID_STATUSES.includes(status as any)) {
      throw new ConflictError(
        `Invalid status. Must be one of: ${PRService.VALID_STATUSES.join(', ')}`,
      )
    }

    const existing = await PRRepository.findById(id)
    if (!existing) {
      throw new NotFoundError(`PR application ${id} not found`)
    }

    const updated = await PRRepository.updateStatus({
      id,
      status,
      reviewNotes,
      reviewedBy,
    })

    return updated
  }
}
