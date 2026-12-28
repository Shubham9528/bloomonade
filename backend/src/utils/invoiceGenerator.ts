import PDFDocument from 'pdfkit'
import * as fs from 'fs'
import * as path from 'path'
import type { InvoiceData } from '../services/invoice.service'

const INVOICE_DIR = path.join(process.cwd(), 'public', 'invoices')

function formatInr(paise: number): string {
  return `₹${(paise / 100).toFixed(2)}`
}

/** Convert a paise amount to Indian English words (e.g. 67600 -> "Six Hundred Seventy Six Rupees Only"). */
function amountInWords(paise: number): string {
  const ones = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen',
  ]
  const tens = [
    '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety',
  ]

  const convertChunk = (n: number): string => {
    if (n === 0) return ''
    if (n < 20) return ones[n]
    if (n < 100) return `${tens[Math.floor(n / 10)]}${ones[n % 10] ? ' ' + ones[n % 10] : ''}`
    return `${ones[Math.floor(n / 100)]} Hundred${n % 100 !== 0 ? ' ' + convertChunk(n % 100) : ''}`
  }

  const rupees = Math.floor(paise / 100)
  const paisePart = paise % 100

  let words = convertChunk(rupees) || 'Zero'
  words += ' Rupee' + (rupees !== 1 ? 's' : '')
  if (paisePart > 0) {
    words += ' and ' + convertChunk(paisePart) + ' Paise'
  }
  words += ' Only'
  return words
}

export async function generateInvoicePDF(data: InvoiceData): Promise<string> {
  if (!fs.existsSync(INVOICE_DIR)) {
    fs.mkdirSync(INVOICE_DIR, { recursive: true })
  }

  const fileName = `bloomonade-${data.invoiceNumber}.pdf`
  const filePath = path.join(INVOICE_DIR, fileName)
  const pdfUrl = `/invoices/${fileName}`

  const doc = new PDFDocument({ size: 'A4', margin: 50, autoFirstPage: false })
  const stream = fs.createWriteStream(filePath)
  doc.pipe(stream)

  doc.addPage()

  const pageWidth = doc.page.width
  const pageHeight = doc.page.height
  const margin = 50
  const contentWidth = pageWidth - margin * 2

  const company = data.company
  const items = data.items

  // ---------- Header ----------
  doc.fontSize(20).font('Helvetica-Bold').fillColor('#111827')
  doc.text(company.name || 'BLOOMONADE', margin, margin, { width: contentWidth, align: 'left' })

  doc.fontSize(9).font('Helvetica').fillColor('#4B5563')
  const companyLines = [
    company.address || '',
    `GSTIN: ${company.gstn || ''}`,
    company.email ? `Email: ${company.email}` : '',
    company.phone ? `Phone: ${company.phone}` : '',
  ].filter(Boolean)
  let cursorY = margin + 28
  companyLines.forEach((line) => {
    doc.text(line, margin, cursorY, { width: contentWidth })
    cursorY += 14
  })

  doc.fontSize(22).font('Helvetica-Bold').fillColor('#111827')
  doc.text('GST INVOICE', margin, margin, {
    width: contentWidth,
    align: 'right',
  })

  // Divider line
  doc.moveTo(margin, cursorY + 10).lineTo(pageWidth - margin, cursorY + 10).stroke()

  // ---------- Invoice & Order details ----------
  let y = cursorY + 28
  doc.fontSize(11).font('Helvetica-Bold').fillColor('#111827')
  doc.text('Invoice Details', margin, y)
  doc.fontSize(9).font('Helvetica').fillColor('#4B5563')
  const invoiceMeta = [
    [`Invoice Number:`, data.invoiceNumber],
    [`Invoice Date:`, new Date(data.invoiceDate).toLocaleDateString('en-IN')],
    [`Order Number:`, data.orderNumber],
    [`Place of Supply:`, data.placeOfSupply || '—'],
  ]
  const metaRightX = margin + contentWidth / 2
  invoiceMeta.forEach(([label, value], i) => {
    doc.text(label, margin, y + 18 + i * 16, { width: 140 })
    doc.text(String(value), margin + 150, y + 18 + i * 16, { width: 200 })
  })

  // Order date / customer gstn on right side
  doc.text(`Order Date:`, metaRightX, y + 18, { width: 140, align: 'right' })
  doc.text(new Date(data.invoiceDate).toLocaleDateString('en-IN'), metaRightX + 150, y + 18, { width: 200 })
  if (data.customerGstn) {
    doc.text(`Customer GSTN:`, metaRightX, y + 34, { width: 140, align: 'right' })
    doc.text(data.customerGstn, metaRightX + 150, y + 34, { width: 200 })
  }

  y += 18 + invoiceMeta.length * 16 + 16

  // ---------- Bill To / Ship To ----------
  doc.fontSize(11).font('Helvetica-Bold').fillColor('#111827')
  doc.text('BILL TO', margin, y)
  doc.text('SHIP TO', margin + contentWidth / 2, y)

  const billLines = [
    data.customerName,
    data.customerEmail,
    data.customerPhone,
    ...(typeof data.billingAddress === 'object' && data.billingAddress !== null
      ? [
          String((data.billingAddress as Record<string, unknown>).fullName || ''),
          String((data.billingAddress as Record<string, unknown>).street || ''),
          String((data.billingAddress as Record<string, unknown>).area || ''),
          String(
            (data.billingAddress as Record<string, unknown>).city || '',
          ),
          String(
            (data.billingAddress as Record<string, unknown>).state || '',
          ),
          String(
            (data.billingAddress as Record<string, unknown>).pincode || '',
          ),
        ]
      : []),
  ].filter(Boolean)

  const shipLines = [
    ...(typeof data.shippingAddress === 'object' && data.shippingAddress !== null
      ? [
          String((data.shippingAddress as Record<string, unknown>).fullName || ''),
          String((data.shippingAddress as Record<string, unknown>).street || ''),
          String((data.shippingAddress as Record<string, unknown>).area || ''),
          String(
            (data.shippingAddress as Record<string, unknown>).city || '',
          ),
          String(
            (data.shippingAddress as Record<string, unknown>).state || '',
          ),
          String(
            (data.shippingAddress as Record<string, unknown>).pincode || '',
          ),
        ]
      : []),
  ].filter(Boolean)

  doc.fontSize(9).font('Helvetica').fillColor('#4B5563')
  billLines.forEach((line, i) => {
    doc.text(line, margin, y + 18 + i * 16, { width: contentWidth / 2 - 20 })
  })
  shipLines.forEach((line, i) => {
    doc.text(line, margin + contentWidth / 2, y + 18 + i * 16, {
      width: contentWidth / 2 - 20,
    })
  })

  const addressRows = Math.max(billLines.length, shipLines.length)
  y += 18 + addressRows * 16 + 16

  // ---------- Line items table ----------
  const tableTop = y
  const colX = [margin, margin + 150, margin + 290, margin + 360, margin + 430, margin + 490, margin + 540]
  const colW = [150, 70, 60, 60, 50, 70, 70]
  const headers = ['Item / Variant', 'HSN', 'Pack', 'Volume', 'Qty', 'Unit Price', 'Amount']

  doc.fontSize(9).font('Helvetica-Bold').fillColor('#111827')
  headers.forEach((h, i) => {
    doc.text(h, colX[i], tableTop, { width: colW[i] })
  })

  // Table header underline
  doc.moveTo(margin, tableTop + 14).lineTo(pageWidth - margin, tableTop + 14).stroke()

  let rowY = tableTop + 22
  items.forEach((item, idx) => {
    doc.fontSize(8.5).font('Helvetica').fillColor('#111827')
    const itemName = `${item.name} ${item.variant ? `(${item.variant})` : ''}`
    doc.text(itemName, colX[0], rowY, { width: colW[0] })
    doc.text(item.hsnCode || '—', colX[1], rowY, { width: colW[1] })
    doc.text(`${item.packOption}`, colX[2], rowY, { width: colW[2] })
    doc.text(item.volumeValue, colX[3], rowY, { width: colW[3] })
    doc.text(String(item.quantity), colX[4], rowY, { width: colW[4], align: 'right' })
    doc.text(formatInr(item.unitPrice), colX[5], rowY, { width: colW[5], align: 'right' })
    doc.text(formatInr(item.totalPrice), colX[6], rowY, { width: colW[6], align: 'right' })
    rowY += 18
  })

  y = rowY + 12

  // ---------- Totals ----------
  const totals = [
    ['Subtotal', formatInr(data.subtotal)],
    ['Discount', `- ${formatInr(data.discount)}`],
    ['Delivery Fee', formatInr(data.deliveryFee)],
    ['Taxable Amount', formatInr(data.taxableAmount)],
    ['CGST', formatInr(data.cgstAmount)],
    ['SGST', formatInr(data.sgstAmount)],
    ['IGST', formatInr(data.igstAmount)],
    ['Round Off', formatInr(data.roundOff)],
    ['Total', formatInr(data.total)],
  ]

  const totalRightX = pageWidth - margin - 160
  totals.forEach(([label, value], i) => {
    const isTotal = label === 'Total'
    doc.fontSize(isTotal ? 11 : 9).font(isTotal ? 'Helvetica-Bold' : 'Helvetica')
    doc.fillColor(isTotal ? '#111827' : '#4B5563')
    doc.text(label, totalRightX, y, { width: 100, align: 'right' })
    doc.text(value, totalRightX + 110, y, { width: 70, align: 'right' })
    y += isTotal ? 20 : 16
  })

  y += 10

  // ---------- Amount in words ----------
  doc.fontSize(9).font('Helvetica-Bold').fillColor('#111827')
  doc.text('Amount in Words:', margin, y)
  doc.fontSize(9).font('Helvetica').fillColor('#4B5563')
  doc.text(amountInWords(data.total), margin + 90, y, { width: contentWidth - 90 })
  y += 30

  // ---------- Bank details ----------
  doc.fontSize(11).font('Helvetica-Bold').fillColor('#111827')
  doc.text('Bank Details', margin, y)
  const bankLines = [
    company.bankName ? `Bank Name: ${company.bankName}` : '',
    company.bankIfsc ? `IFSC: ${company.bankIfsc}` : '',
    company.bankAccountNo ? `Account No: ${company.bankAccountNo}` : '',
  ].filter(Boolean)
  doc.fontSize(9).font('Helvetica').fillColor('#4B5563')
  bankLines.forEach((line, i) => {
    doc.text(line, margin, y + 18 + i * 16, { width: contentWidth })
  })
  y += 18 + bankLines.length * 16 + 20

  // ---------- Terms & conditions ----------
  if (data.termsConditions) {
    doc.fontSize(11).font('Helvetica-Bold').fillColor('#111827')
    doc.text('Terms & Conditions', margin, y)
    doc.fontSize(8.5).font('Helvetica').fillColor('#4B5563')
    doc.text(data.termsConditions, margin, y + 18, { width: contentWidth })
    y += 80
  }

  // ---------- Footer ----------
  doc.fontSize(9).font('Helvetica-Bold').fillColor('#111827')
  doc.text('Thank you for your business!', margin, y)
  doc.fontSize(9).font('Helvetica').fillColor('#6B7280')
  doc.text('This is a computer-generated GST invoice and does not require a physical signature.', margin, y + 16, {
    width: contentWidth,
  })

  doc.text(
    `Generated on ${new Date().toLocaleDateString('en-IN')} | Bloomonade — Direct Booking`,
    margin,
    pageHeight - 60,
    { width: contentWidth, align: 'center' },
  )

  doc.end()

  await new Promise<void>((resolve, reject) => {
    stream.on('finish', () => resolve())
    stream.on('error', (err) => reject(err))
  })

  return pdfUrl
}
