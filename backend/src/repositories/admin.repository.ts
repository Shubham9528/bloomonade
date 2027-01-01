import { BaseRepository } from './base.repository'

export interface AdminUserDTO {
  id: string
  email: string
  role: string
  fullName: string | null
  isActive: boolean
  lastLoginAt: string | null
  createdAt: string
  updatedAt: string
}

export class AdminRepository extends BaseRepository {
  static async listAll({
    limit = 50,
    offset = 0,
  }: { limit?: number; offset?: number } = {}): Promise<AdminUserDTO[]> {
    const result = await this.query(
      `SELECT id, email, role, full_name as "fullName", is_active as "isActive",
              last_login_at as "lastLoginAt", created_at as "createdAt", updated_at as "updatedAt"
       FROM admin_users
       ORDER BY created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset],
    )
    return result.rows as AdminUserDTO[]
  }

  static async countAll(): Promise<number> {
    const result = await this.query(`SELECT COUNT(*) FROM admin_users`)
    return Number(result.rows[0].count)
  }

  static async findById(id: string): Promise<AdminUserDTO | null> {
    const result = await this.query(
      `SELECT id, email, role, full_name as "fullName", is_active as "isActive",
              last_login_at as "lastLoginAt", created_at as "createdAt", updated_at as "updatedAt"
       FROM admin_users
       WHERE id = $1`,
      [id],
    )
    return result.rows[0] as AdminUserDTO | null
  }

  static async findByEmail(email: string): Promise<AdminUserDTO | null> {
    const result = await this.query(
      `SELECT id, email, role, full_name as "fullName", is_active as "isActive",
              last_login_at as "lastLoginAt", created_at as "createdAt", updated_at as "updatedAt"
       FROM admin_users
       WHERE email = $1`,
      [email],
    )
    return result.rows[0] as AdminUserDTO | null
  }

  static async create(data: {
    email: string
    passwordHash: string
    role: string
    fullName?: string
    isActive?: boolean
  }): Promise<AdminUserDTO> {
    const result = await this.query(
      `INSERT INTO admin_users (email, password_hash, role, full_name, is_active)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, email, role, full_name as "fullName", is_active as "isActive",
                 last_login_at as "lastLoginAt", created_at as "createdAt", updated_at as "updatedAt"`,
      [
        data.email,
        data.passwordHash,
        data.role,
        data.fullName ?? null,
        data.isActive ?? true,
      ],
    )
    return result.rows[0] as AdminUserDTO
  }

  static async updateById(
    id: string,
    data: { role?: string; isActive?: boolean; fullName?: string },
  ): Promise<AdminUserDTO | null> {
    const fields: string[] = []
    const values: unknown[] = []
    let paramIdx = 1

    if (data.role !== undefined) {
      fields.push(`role = $${paramIdx++}`)
      values.push(data.role)
    }
    if (data.isActive !== undefined) {
      fields.push(`is_active = $${paramIdx++}`)
      values.push(data.isActive)
    }
    if (data.fullName !== undefined) {
      fields.push(`full_name = $${paramIdx++}`)
      values.push(data.fullName)
    }

    if (fields.length === 0) {
      return this.findById(id)
    }

    values.push(id)
    const result = await this.query(
      `UPDATE admin_users
       SET ${fields.join(', ')}
       WHERE id = $${paramIdx}
       RETURNING id, email, role, full_name as "fullName", is_active as "isActive",
                 last_login_at as "lastLoginAt", created_at as "createdAt", updated_at as "updatedAt"`,
      values,
    )
    return result.rows[0] as AdminUserDTO | null
  }

  static async deactivateById(id: string): Promise<AdminUserDTO | null> {
    const result = await this.query(
      `UPDATE admin_users
       SET is_active = FALSE
       WHERE id = $1
       RETURNING id, email, role, full_name as "fullName", is_active as "isActive",
                 last_login_at as "lastLoginAt", created_at as "createdAt", updated_at as "updatedAt"`,
      [id],
    )
    return result.rows[0] as AdminUserDTO | null
  }
}
