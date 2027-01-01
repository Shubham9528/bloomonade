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

export interface InvoiceListItem {
  id: string
  orderId: string
  orderNumber: string
  invoiceNumber: string
  invoiceDate: string
  pdfUrl?: string
  companyGstn: string
  generatedAt: string
  customerName: string
  customerEmail: string
  total: number
  status: string
  paymentStatus: string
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

  static async listInvoices({
    limit = 50,
    offset = 0,
  }: { limit?: number; offset?: number } = {}): Promise<InvoiceListItem[]> {
    const result = await this.query(
      `SELECT i.id, i.order_id as "orderId", o.order_number as "orderNumber",
              i.invoice_number as "invoiceNumber", i.invoice_date as "invoiceDate",
              i.pdf_url as "pdfUrl", i.company_gstn as "companyGstn",
              i.generated_at as "generatedAt", o.customer_name as "customerName",
              o.customer_email as "customerEmail", o.total as "total",
              o.status as "status", o.payment_status as "paymentStatus"
       FROM invoices i
       JOIN orders o ON i.order_id = o.id
       ORDER BY i.generated_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset],
    )
    return result.rows as InvoiceListItem[]
  }

  static async countInvoices(): Promise<number> {
    const result = await this.query(`SELECT COUNT(*) FROM invoices`)
    return Number(result.rows[0].count)
  }

  static async deleteByOrderId(orderId: string): Promise<void> {
    await this.query(`DELETE FROM invoices WHERE order_id = $1`, [orderId])
  }

  static async updatePdfUrl(id: string, pdfUrl: string) {
    const result = await this.query(
      `UPDATE invoices SET pdf_url = $1 WHERE id = $2 RETURNING id, pdf_url as "pdfUrl"`,
      [pdfUrl, id],
    )
    return result.rows[0] ?? null
  }
}
