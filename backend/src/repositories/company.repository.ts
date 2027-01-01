import { BaseRepository } from './base.repository'

export interface CompanyDetailsDTO {
  id: string
  companyGstn: string
  companyName: string
  companyAddress: string
  companyEmail: string | null
  companyPhone: string | null
  bankName: string | null
  bankIfsc: string | null
  bankAccountNo: string | null
  supportEmail: string | null
  supportPhone: string | null
  termsConditions: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export class CompanyRepository extends BaseRepository {
  static async findActive(): Promise<CompanyDetailsDTO | null> {
    const result = await this.query(
      `SELECT id, company_gstn as "companyGstn", company_name as "companyName",
              company_address as "companyAddress", company_email as "companyEmail",
              company_phone as "companyPhone", bank_name as "bankName",
              bank_ifsc as "bankIfsc", bank_account_no as "bankAccountNo",
              support_email as "supportEmail", support_phone as "supportPhone",
              terms_conditions as "termsConditions", is_active as "isActive",
              created_at as "createdAt", updated_at as "updatedAt"
       FROM company_details
       WHERE is_active = TRUE
       ORDER BY created_at DESC
       LIMIT 1`,
    )
    return result.rows[0] as CompanyDetailsDTO | null
  }

  static async updateById(
    id: string,
    data: Partial<Omit<CompanyDetailsDTO, 'id' | 'createdAt' | 'updatedAt'>>,
  ): Promise<CompanyDetailsDTO | null> {
    const fields: string[] = []
    const values: unknown[] = []
    let paramIdx = 1

    const columnMap: Record<string, string> = {
      companyGstn: 'company_gstn',
      companyName: 'company_name',
      companyAddress: 'company_address',
      companyEmail: 'company_email',
      companyPhone: 'company_phone',
      bankName: 'bank_name',
      bankIfsc: 'bank_ifsc',
      bankAccountNo: 'bank_account_no',
      supportEmail: 'support_email',
      supportPhone: 'support_phone',
      termsConditions: 'terms_conditions',
      isActive: 'is_active',
    }

    for (const [key, value] of Object.entries(data)) {
      if (value === undefined) continue
      fields.push(`${columnMap[key]} = $${paramIdx++}`)
      values.push(value)
    }

    if (fields.length === 0) {
      return this.findById(id)
    }

    values.push(id)
    const result = await this.query(
      `UPDATE company_details
       SET ${fields.join(', ')}
       WHERE id = $${paramIdx}
       RETURNING id, company_gstn as "companyGstn", company_name as "companyName",
                 company_address as "companyAddress", company_email as "companyEmail",
                 company_phone as "companyPhone", bank_name as "bankName",
                 bank_ifsc as "bankIfsc", bank_account_no as "bankAccountNo",
                 support_email as "supportEmail", support_phone as "supportPhone",
                 terms_conditions as "termsConditions", is_active as "isActive",
                 created_at as "createdAt", updated_at as "updatedAt"`,
      values,
    )
    return result.rows[0] as CompanyDetailsDTO | null
  }

  private static async findById(id: string): Promise<CompanyDetailsDTO | null> {
    const result = await this.query(
      `SELECT id, company_gstn as "companyGstn", company_name as "companyName",
              company_address as "companyAddress", company_email as "companyEmail",
              company_phone as "companyPhone", bank_name as "bankName",
              bank_ifsc as "bankIfsc", bank_account_no as "bankAccountNo",
              support_email as "supportEmail", support_phone as "supportPhone",
              terms_conditions as "termsConditions", is_active as "isActive",
              created_at as "createdAt", updated_at as "updatedAt"
       FROM company_details
       WHERE id = $1`,
      [id],
    )
    return result.rows[0] as CompanyDetailsDTO | null
  }
}
