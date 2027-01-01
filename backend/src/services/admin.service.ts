import { comparePassword } from '../utils/auth'
import { signToken } from '../utils/jwt'
import { getPool } from '../config/database'
import { AppError, NotFoundError, ConflictError } from '../utils/errors'
import { CompanyRepository } from '../repositories/company.repository'
import { AdminRepository } from '../repositories/admin.repository'
import type { CompanyDetailsDTO } from '../repositories/company.repository'
import type { AdminUserDTO } from '../repositories/admin.repository'
import { hashPassword } from '../utils/auth'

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

  static async getCompany(): Promise<CompanyDetailsDTO | null> {
    return CompanyRepository.findActive()
  }

  static async updateCompany(
    data: Partial<Omit<CompanyDetailsDTO, 'id' | 'createdAt' | 'updatedAt'>>,
  ): Promise<CompanyDetailsDTO> {
    const existing = await CompanyRepository.findActive()
    if (!existing) {
      throw new NotFoundError('Company details not found.')
    }

    const updated = await CompanyRepository.updateById(existing.id, data)
    if (!updated) {
      throw new NotFoundError('Company details not found.')
    }
    return updated
  }

  static async listStaff({
    limit = 50,
    offset = 0,
  }: { limit?: number; offset?: number } = {}): Promise<{
    staff: AdminUserDTO[]
    total: number
    limit: number
    offset: number
  }> {
    const [staff, total] = await Promise.all([
      AdminRepository.listAll({ limit, offset }),
      AdminRepository.countAll(),
    ])
    return { staff, total, limit, offset }
  }

  static async createStaff(data: {
    email: string
    password: string
    role: 'admin' | 'staff'
    fullName?: string
  }): Promise<AdminUserDTO> {
    const existing = await AdminRepository.findByEmail(data.email)
    if (existing) {
      throw new ConflictError(`An admin user with email ${data.email} already exists.`)
    }

    const passwordHash = await hashPassword(data.password)

    return AdminRepository.create({
      email: data.email,
      passwordHash,
      role: data.role,
      fullName: data.fullName,
      isActive: true,
    })
  }

  static async updateStaff(
    id: string,
    data: { role?: 'admin' | 'staff'; isActive?: boolean; fullName?: string },
  ): Promise<AdminUserDTO> {
    const existing = await AdminRepository.findById(id)
    if (!existing) {
      throw new NotFoundError('Staff member not found.')
    }

    const updated = await AdminRepository.updateById(id, data)
    if (!updated) {
      throw new NotFoundError('Staff member not found.')
    }
    return updated
  }

  static async deactivateStaff(
    id: string,
    currentAdminId: string,
  ): Promise<AdminUserDTO> {
    if (id === currentAdminId) {
      throw new ConflictError('You cannot deactivate your own account.')
    }

    const existing = await AdminRepository.findById(id)
    if (!existing) {
      throw new NotFoundError('Staff member not found.')
    }

    const deactivated = await AdminRepository.deactivateById(id)
    if (!deactivated) {
      throw new NotFoundError('Staff member not found.')
    }
    return deactivated
  }
}
