import { comparePassword } from '../utils/auth'
import { signToken } from '../utils/jwt'
import { getPool } from '../config/database'
import { AppError } from '../utils/errors'

export interface AdminLoginInput {
  email: string
  password: string
}

export interface AdminLoginResult {
  adminId: string
  email: string
  role: string
  token: string
}

export class AdminService {
  static async login(input: AdminLoginInput): Promise<AdminLoginResult> {
    const pool = getPool()
    const result = await pool.query(
      `SELECT id, email, password_hash, role, is_active
       FROM admin_users
       WHERE email = $1`,
      [input.email],
    )

    if (result.rows.length === 0) {
      throw new AppError('Invalid email or password', 401)
    }

    const admin = result.rows[0]

    if (!admin.is_active) {
      throw new AppError('Admin account is inactive', 401)
    }

    const isValid = await comparePassword(input.password, admin.password_hash)
    if (!isValid) {
      throw new AppError('Invalid email or password', 401)
    }

    // Update last login
    await pool.query(
      `UPDATE admin_users SET last_login_at = now() WHERE id = $1`,
      [admin.id],
    )

    const token = signToken({
      adminId: admin.id,
      email: admin.email,
      role: admin.role,
    })

    return {
      adminId: admin.id,
      email: admin.email,
      role: admin.role,
      token,
    }
  }
}
