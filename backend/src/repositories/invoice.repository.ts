import { BaseRepository } from './base.repository'

export interface InvoiceDTO {
  id: string
  orderId: string
  invoiceNumber: string
  invoiceDate: string
  pdfUrl?: string
  companyGstn: string
  generatedAt: string
}

export class InvoiceRepository extends BaseRepository {
  static async create(invoiceData: {
    orderId: string
    invoiceNumber: string
    companyGstn: string
    pdfUrl?: string
  }) {
    const result = await this.query(
      `INSERT INTO invoices (
        order_id, invoice_number, company_gstn, pdf_url
      ) VALUES ($1, $2, $3, $4)
      RETURNING id, order_id as "orderId", invoice_number as "invoiceNumber",
              invoice_date as "invoiceDate", pdf_url as "pdfUrl",
              company_gstn as "companyGstn", generated_at as "generatedAt"`,
      [
        invoiceData.orderId,
        invoiceData.invoiceNumber,
        invoiceData.companyGstn,
        invoiceData.pdfUrl ?? null,
      ],
    )
    return result.rows[0] as InvoiceDTO
  }

  static async findByOrderId(orderId: string) {
    const result = await this.query(
      `SELECT id, order_id as "orderId", invoice_number as "invoiceNumber",
              invoice_date as "invoiceDate", pdf_url as "pdfUrl",
              company_gstn as "companyGstn", generated_at as "generatedAt"
       FROM invoices
       WHERE order_id = $1`,
      [orderId],
    )
    return result.rows[0] as InvoiceDTO | null
  }

  static async updatePdfUrl(id: string, pdfUrl: string) {
    const result = await this.query(
      `UPDATE invoices SET pdf_url = $1 WHERE id = $2 RETURNING id, pdf_url as "pdfUrl"`,
      [pdfUrl, id],
    )
    return result.rows[0] ?? null
  }
}
