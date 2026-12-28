import { getClient, query } from '../config/database'
import { getEnv } from '../config/index'
import { OrderRepository } from '../repositories/order.repository'
import { OrderItemRepository } from '../repositories/order_item.repository'
import { ProductRepository } from '../repositories/product.repository'
import { InvoiceRepository } from '../repositories/invoice.repository'
import { NotFoundError, ConflictError } from '../utils/errors'

export interface InvoiceData {
  orderId: string
  invoiceNumber: string
  orderNumber: string
  invoiceDate: string
  customerName: string
  customerEmail: string
  customerPhone: string
  billingAddress: Record<string, unknown>
  shippingAddress: Record<string, unknown>
  placeOfSupply?: string
  customerGstn?: string
  subtotal: number
  discount: number
  deliveryFee: number
  taxableAmount: number
  cgstAmount: number
  sgstAmount: number
  igstAmount: number
  roundOff: number
  total: number
  items: Array<{
    name: string
    variant: string
    packOption: string
    packSize: number
    volumeValue: string
    quantity: number
    unitPrice: number
    totalPrice: number
    hsnCode?: string
    gstRate?: number
  }>
  company: {
    gstn: string
    name: string
    address: string
    email?: string
    phone?: string
    bankName?: string
    bankIfsc?: string
    bankAccountNo?: string
  }
  supportEmail?: string
  supportPhone?: string
  termsConditions?: string
}

export interface GenerateInvoiceResult {
  invoiceId: string
  invoiceNumber: string
  pdfUrl: string
}

export class InvoiceService {
  static async generateInvoice(orderId: string): Promise<GenerateInvoiceResult> {
    // Fetch order with items
    const order = await OrderRepository.findById(orderId)
    if (!order) {
      throw new NotFoundError(`Order ${orderId} not found`)
    }

    if (order.payment_status !== 'paid') {
      throw new ConflictError('Invoice can only be generated for paid orders')
    }

    // Check if invoice already exists
    const existingInvoice = await InvoiceRepository.findByOrderId(orderId)
    if (existingInvoice) {
      return {
        invoiceId: existingInvoice.id,
        invoiceNumber: existingInvoice.invoiceNumber,
        pdfUrl: existingInvoice.pdfUrl ?? '',
      }
    }

    // Fetch order items
    const items = await OrderItemRepository.findByOrderId(orderId)

    // Fetch products for HSN codes
    const productIds = items.map((item) => item.product_id).filter(Boolean)
    const productResult = await query(
      `SELECT id, hsn_code as "hsnCode", gst_rate as "gstRate" FROM products WHERE id = ANY($1::uuid[])`,
      [productIds],
    )
    const productMap = new Map(
      productResult.rows.map((row: any) => [row.id, row]),
    )

    // Build invoice data
    const env = getEnv()

    const invoiceNumber = order.order_number
    const invoiceDate = new Date().toISOString()

    const invoiceData: InvoiceData = {
      orderId,
      invoiceNumber,
      orderNumber: order.order_number,
      invoiceDate,
      customerName: order.customer_name,
      customerEmail: order.customer_email,
      customerPhone: order.customer_phone,
      billingAddress:
        typeof order.billing_address === 'string'
          ? JSON.parse(order.billing_address)
          : order.billing_address,
      shippingAddress:
        typeof order.shipping_address === 'string'
          ? JSON.parse(order.shipping_address)
          : order.shipping_address,
      placeOfSupply: order.place_of_supply,
      customerGstn: order.customer_gstn,
      subtotal: order.subtotal,
      discount: order.discount,
      deliveryFee: order.delivery_fee,
      taxableAmount: order.taxable_amount,
      cgstAmount: order.cgst_amount,
      sgstAmount: order.sgst_amount,
      igstAmount: order.igst_amount,
      roundOff: order.round_off,
      total: order.total,
      items: items.map((item) => {
        const product = productMap.get(item.product_id)
        return {
          name: item.name,
          variant: item.variant,
          packOption: item.pack_option,
          packSize: item.pack_size,
          volumeValue: item.volume_value,
          quantity: item.quantity,
          unitPrice: item.unit_price,
          totalPrice: item.total_price,
          hsnCode: product?.hsnCode,
          gstRate: product?.gstRate,
        }
      }),
      company: {
        gstn: env.COMPANY_GSTN || '',
        name: env.COMPANY_NAME || '',
        address: env.COMPANY_ADDRESS || '',
        email: env.COMPANY_EMAIL,
        phone: env.COMPANY_PHONE,
        bankName: env.BANK_NAME,
        bankIfsc: env.BANK_IFSC,
        bankAccountNo: env.BANK_ACCOUNT_NO,
      },
      supportEmail: env.SUPPORT_EMAIL,
      supportPhone: env.SUPPORT_PHONE,
      termsConditions: env.TERMS_CONDITIONS,
    }

    // Generate PDF
    const pdfUrl = await this.generateInvoicePDF(invoiceData)

    // Save invoice record
    const invoice = await InvoiceRepository.create({
      orderId,
      invoiceNumber,
      companyGstn: env.COMPANY_GSTN || '',
      pdfUrl,
    })

    return {
      invoiceId: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      pdfUrl: invoice.pdfUrl ?? '',
    }
  }

  static async generateInvoicePDF(data: InvoiceData): Promise<string> {
    // TODO: Integrate PDF generation library (pdfkit / puppeteer / etc.)
    // For now, return a placeholder URL. The actual PDF generation
    // should render an HTML template with GST invoice details and
    // store it (e.g., ImageKit / S3 / local storage).
    //
    // Required PDF content per plan:
    // - Company name, address, GSTIN, email, phone
    // - Invoice number + date
    // - BILL TO + SHIP TO addresses
    // - Place of Supply
    // - Line items: name, HSN, quantity, unit rate, tax %, amount
    // - Subtotal, taxable amount, CGST, SGST/IGST, shipping, round off
    // - Total, bank details, terms & conditions, amount in words
    // eslint-disable-next-line no-console
    console.log('[INVOICE PDF] Generating invoice for order:', data.orderNumber)
    return `https://ik.imagekit.io/invoices/bloomonade-${data.invoiceNumber}.pdf`
  }

  static async getInvoiceByOrderId(orderId: string) {
    const invoice = await InvoiceRepository.findByOrderId(orderId)
    if (!invoice) {
      throw new NotFoundError(`Invoice not found for order ${orderId}`)
    }
    return invoice
  }
}
