import { BaseRepository } from './base.repository'

export interface PRApplicationDTO {
  id: string
  referenceId: string
  creatorName: string
  creatorEmail: string
  creatorPhone?: string
  socialMediaHandles: Record<string, string>
  followerCount?: number
  category?: string
  message: string
  status: string
  reviewedBy?: string
  reviewNotes?: string
  reviewedAt?: string
  createdAt: string
  updatedAt: string
}

export class PRRepository extends BaseRepository {
  static async create(prData: {
    referenceId: string
    creatorName: string
    creatorEmail: string
    creatorPhone?: string
    socialMediaHandles?: Record<string, string>
    followerCount?: number
    category?: string
    message: string
  }) {
    const result = await this.query(
      `INSERT INTO pr_applications (
        reference_id, creator_name, creator_email, creator_phone,
        social_media_handles, follower_count, category, message, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending')
      RETURNING id, reference_id as "referenceId", creator_name as "creatorName",
        creator_email as "creatorEmail", creator_phone as "creatorPhone",
        social_media_handles as "socialMediaHandles", follower_count as "followerCount",
        category, message, status, reviewed_by as "reviewedBy",
        review_notes as "reviewNotes", reviewed_at as "reviewedAt",
        created_at as "createdAt", updated_at as "updatedAt"`,
      [
        prData.referenceId,
        prData.creatorName,
        prData.creatorEmail,
        prData.creatorPhone ?? null,
        JSON.stringify(prData.socialMediaHandles ?? {}),
        prData.followerCount ?? null,
        prData.category ?? null,
        prData.message,
      ],
    )
    return result.rows[0] as PRApplicationDTO
  }

  static async findById(id: string) {
    const result = await this.query(
      `SELECT id, reference_id as "referenceId", creator_name as "creatorName",
        creator_email as "creatorEmail", creator_phone as "creatorPhone",
        social_media_handles as "socialMediaHandles", follower_count as "followerCount",
        category, message, status, reviewed_by as "reviewedBy",
        review_notes as "reviewNotes", reviewed_at as "reviewedAt",
        created_at as "createdAt", updated_at as "updatedAt"
       FROM pr_applications WHERE id = $1`,
      [id],
    )
    return result.rows[0] as PRApplicationDTO | null
  }

  static async findByReferenceId(referenceId: string) {
    const result = await this.query(
      `SELECT id, reference_id as "referenceId", creator_name as "creatorName",
        creator_email as "creatorEmail", creator_phone as "creatorPhone",
        social_media_handles as "socialMediaHandles", follower_count as "followerCount",
        category, message, status, reviewed_by as "reviewedBy",
        review_notes as "reviewNotes", reviewed_at as "reviewedAt",
        created_at as "createdAt", updated_at as "updatedAt"
       FROM pr_applications WHERE reference_id = $1`,
      [referenceId],
    )
    return result.rows[0] as PRApplicationDTO | null
  }

  static async listAll({
    status,
    limit = 50,
    offset = 0,
  }: {
    status?: string
    limit?: number
    offset?: number
  }) {
    let queryText = `
      SELECT id, reference_id as "referenceId", creator_name as "creatorName",
        creator_email as "creatorEmail", creator_phone as "creatorPhone",
        social_media_handles as "socialMediaHandles", follower_count as "followerCount",
        category, message, status, reviewed_by as "reviewedBy",
        review_notes as "reviewNotes", reviewed_at as "reviewedAt",
        created_at as "createdAt", updated_at as "updatedAt"
       FROM pr_applications`
    const values: unknown[] = []

    if (status) {
      queryText += ` WHERE status = $${values.length + 1}`
      values.push(status)
    }

    queryText += ` ORDER BY created_at DESC LIMIT $${values.length + 1} OFFSET $${values.length + 2}`
    values.push(limit, offset)

    const result = await this.query(queryText, values)
    return result.rows as PRApplicationDTO[]
  }

  static async updateStatus({
    id,
    status,
    reviewNotes,
    reviewedBy,
  }: {
    id: string
    status: string
    reviewNotes?: string
    reviewedBy?: string
  }) {
    const result = await this.query(
      `UPDATE pr_applications SET
        status = $1,
        review_notes = $2,
        reviewed_by = $3,
        reviewed_at = now(),
        updated_at = now()
       WHERE id = $4
       RETURNING id, reference_id as "referenceId", creator_name as "creatorName",
         creator_email as "creatorEmail", creator_phone as "creatorPhone",
         social_media_handles as "socialMediaHandles", follower_count as "followerCount",
         category, message, status, reviewed_by as "reviewedBy",
         review_notes as "reviewNotes", reviewed_at as "reviewedAt",
         created_at as "createdAt", updated_at as "updatedAt"`,
      [status, reviewNotes ?? null, reviewedBy ?? null, id],
    )
    return result.rows[0] as PRApplicationDTO | null
  }
}
