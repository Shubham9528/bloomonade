import { BaseRepository } from './base.repository'

export interface ContactDTO {
  referenceId: string
  name: string
  email: string
  topic: string
  message: string
  createdAt: string
}

export class ContactRepository extends BaseRepository {
  static async create(contactData: {
    referenceId: string
    name: string
    email: string
    topic: string
    message: string
  }) {
    const result = await this.query(
      `INSERT INTO contacts (
        reference_id, name, email, topic, message
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING reference_id as "referenceId", name, email, topic, message, created_at as "createdAt"`,
      [
        contactData.referenceId,
        contactData.name,
        contactData.email,
        contactData.topic,
        contactData.message,
      ],
    )
    return result.rows[0] as ContactDTO
  }

  static async findByReferenceId(referenceId: string) {
    const result = await this.query(
      `SELECT reference_id as "referenceId", name, email, topic, message, created_at as "createdAt"
       FROM contacts
       WHERE reference_id = $1`,
      [referenceId],
    )
    return result.rows[0] as ContactDTO | null
  }

  static async listAll({
    limit = 50,
    offset = 0,
    topic,
  }: {
    limit?: number
    offset?: number
    topic?: string
  } = {}) {
    const conditions: string[] = []
    const values: unknown[] = []
    let paramIdx = 1

    if (topic) {
      conditions.push(`topic = $${paramIdx++}`)
      values.push(topic)
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    const result = await this.query(
      `SELECT reference_id as "referenceId", name, email, topic, message, created_at as "createdAt"
       FROM contacts
       ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIdx++} OFFSET $${paramIdx++}`,
      [...values, limit, offset],
    )
    return result.rows as ContactDTO[]
  }
}
