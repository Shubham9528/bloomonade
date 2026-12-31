import PDFDocument from 'pdfkit'
import * as fs from 'fs'
import * as path from 'path'
import type { InvoiceData } from '../services/invoice.service'

const INVOICE_DIR = path.resolve(__dirname, '../../public/invoices')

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
    if (n >= 1000) {
      const unit = n >= 10000000 ? 10000000 : n >= 100000 ? 100000 : 1000
      const label = unit === 10000000 ? 'Crore' : unit === 100000 ? 'Lakh' : 'Thousand'
      return [convertChunk(Math.floor(n / unit)), label, convertChunk(n % unit)].filter(Boolean).join(' ')
    }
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
  const pdfUrl = `public/invoices/${fileName}`

  const doc = new PDFDocument({ size: 'A4', margin: 50, info: { Title: data.invoiceNumber } })
  const fonts = path.resolve(__dirname, '../../assets/fonts')
  const regularPath = path.join(fonts, 'NotoSans-Regular.ttf')
  const boldPath = path.join(fonts, 'NotoSans-Bold.ttf')
  const unicode = fs.existsSync(regularPath) && fs.existsSync(boldPath)
  doc.registerFont('regular', unicode ? regularPath : 'Helvetica')
  doc.registerFont('bold', unicode ? boldPath : 'Helvetica-Bold')
  const money = (paise: number) => unicode ? formatInr(paise) : formatInr(paise).replace('₹', 'INR ')
  const L = 50, W = doc.page.width - 2 * L, R = L + W
  const bottom = doc.page.height - 105
  const ink = '#152F43', teal = '#006B79', muted = '#40596A', pale = '#EAF5F5'
  let y = L, page = 1
  const date = (d: Date) => d.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })
  const generated = date(new Date())
  const font = (size: number, bold: boolean) => doc.font(bold ? 'bold' : 'regular').fontSize(size)
  const rule = (at: number, color = '#CCDADD') =>
    doc.moveTo(L, at).lineTo(R, at).lineWidth(0.7).strokeColor(color).stroke()
  type Align = 'left' | 'center' | 'right'
  // Measure and render with the same font. Page breaks are handled explicitly.
  function lines(value: string, width: number, size = 9, bold = false): string[] {
    font(size, bold)
    const result: string[] = []
    for (const paragraph of value.split(/\r?\n/)) {
      let current = ''
      for (const word of paragraph.trim().split(/\s+/)) {
        const next = current ? current + ' ' + word : word
        if (doc.widthOfString(next) <= width) { current = next; continue }
        if (current) result.push(current)
        current = ''
        for (const ch of word) {
          if (doc.widthOfString(current + ch) > width) { result.push(current); current = '' }
          current += ch
        }
      }
      result.push(current)
    }
    return result
  }
  function label(s: string, x: number, top: number, width: number, size = 9,
                 bold = false, color = ink, align: Align = 'left') {
    font(size, bold).fillColor(color)
    const measured = doc.widthOfString(s)
    if (measured > width) font(size * width / measured, bold)
    const extra = Math.max(0, width - measured)
    doc.text(s, x + (align === 'right' ? extra : align === 'center' ? extra / 2 : 0),
      top, { lineBreak: false })
  }
  function footer() {
    rule(bottom + 8)
    label('Thank you for your business!', L, bottom + 14, W, 9, true, teal)
    label('This is a computer-generated GST invoice and does not require a physical signature.',
      L, bottom + 29, W, 8, false, muted)
    label('Bloomonade — Direct Booking', L, bottom + 40, W, 8, false, muted)
    label('Generated on ' + generated + '   /   Page ' + page, L, bottom + 40, W, 8, false, muted, 'right')
  }
  function nextPage() {
    footer()
    doc.addPage()
    page++
    label('BLOOMONADE', L, L, W, 11, true, teal)
    const ref = lines('GST INVOICE   /   ' + data.invoiceNumber, W - 130, 10, true)
    ref.forEach((v, i) => label(v, L + 130, L + i * 14, W - 130, 10, true, ink, 'right'))
    rule(L + 8 + ref.length * 14)
    y = L + 18 + ref.length * 14
  }
  function reserve(height: number) {
    if (y + height > bottom) nextPage()
  }
  const company = data.company
  doc.rect(L, y, 38, 3).fill(teal)
  y += 10
  const title = lines(company.name || 'BLOOMONADE', W - 150, 16, true)
  label('GST INVOICE', L, y, W, 17, true, teal, 'right')
  for (const line of title) { reserve(22); label(line, L, y, W - 150, 16, true); y += 22 }
  y += 5
  const contacts = [company.gstn && 'GSTIN ' + company.gstn, company.email, company.phone]
  for (const line of lines([company.address, contacts.filter(Boolean).join('   |   ')].filter(Boolean).join('\n'), W)) {
    reserve(14)
    label(line, L, y, W, 9, false, muted)
    y += 14
  }
  y += 10
  rule(y, teal)
  y += 12
  const half = (W - 22) / 2
  const orderDate = (data as InvoiceData & { orderDate?: string | Date }).orderDate
  function addressState(raw: unknown): string {
    if (!raw || typeof raw !== 'object') return ''
    const state = (raw as Record<string, unknown>).state
    return typeof state === 'string' ? state.trim() : ''
  }
  // Display fallback only. Tax amounts always come from InvoiceData.
  const supplied = String(data.placeOfSupply ?? '').trim()
  const supply = (supplied && !/^[-–—]+$/.test(supplied) ? supplied : '')
    || addressState(data.shippingAddress) || addressState(data.billingAddress) || '—'
  const meta = [
    ['Invoice number', data.invoiceNumber, 'Order number', data.orderNumber],
    ['Invoice date', date(new Date(data.invoiceDate)), 'Order date', date(new Date(orderDate ?? data.invoiceDate))],
    ['Place of supply', supply, 'Customer GSTIN', data.customerGstn || '—'],
  ]
  for (const row of meta) {
    const values = [1, 3].map(i => lines(String(row[i]), half - 89, 9, true))
    const height = Math.max(...values.map(v => v.length)) * 14 + 4
    reserve(height)
    values.forEach((v, i) => {
      const x = L + i * (half + 22)
      label(String(row[i * 2]), x, y, 87, 9, false, muted)
      v.forEach((line, j) => label(line, x + 89, y + j * 14, half - 89, 9, true))
    })
    y += height
  }
  y += 6
  rule(y)
  y += 11
  function address(raw: unknown, billing: boolean) {
    const a = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
    const name = String(a.fullName || data.customerName || '').trim()
    const parts = [name, billing && name.toLowerCase() !== String(data.customerName || '').trim().toLowerCase() && data.customerName,
      [a.street, a.area].filter(Boolean).join(', '),
      [a.city, a.state, a.pincode].filter(Boolean).join(', '),
      billing && data.customerEmail, billing && data.customerPhone]
    return lines(parts.filter(Boolean).join('\n') || '—', half)
  }
  const addresses = [address(data.billingAddress, true), address(data.shippingAddress, false)]
  const addressRows = Math.max(...addresses.map(a => a.length))
  reserve(Math.min(600, 32 + addressRows * 14))
  for (let j = 0; j < addressRows; j++) {
    if (j === 0 || y + 14 > bottom) {
      reserve(33)
      label('BILL TO', L, y, half, 11, true, teal)
      label('SHIP TO', L + half + 22, y, half, 11, true, teal)
      y += 19
    }
    addresses.forEach((a, i) => label(a[j] || '', L + i * (half + 22), y, half))
    y += 14
  }
  y += 15
  const widths = [W - 360, 65, 55, 55, 35, 75, 75]
  const alignments: Align[] = ['left', 'left', 'left', 'left', 'center', 'right', 'right']
  function cells(values: string[], header = false) {
    let x = L
    values.forEach((v, i) => {
      label(v, x + 5, y, widths[i] - 10, 9, header, header ? '#FFFFFF' : ink, alignments[i])
      x += widths[i]
    })
  }
  function tableHead() {
    doc.rect(L, y, W, 26).fill(ink)
    y += 6
    cells(['Item / Variant', 'HSN', 'Pack', 'Volume', 'Qty', 'Unit Price', 'Amount'], true)
    y += 20
  }
  const totals = [
    ['Subtotal', data.subtotal], ['Discount', -Math.abs(data.discount)],
    ['Delivery fee', data.deliveryFee], ['Taxable amount', data.taxableAmount],
    ['CGST', data.cgstAmount], ['SGST', data.sgstAmount], ['IGST', data.igstAmount],
    ['Round off', data.roundOff],
  ] as const
  const side = W - 222
  const words = lines(amountInWords(data.total), side)
  const bank = [company.bankName && 'Bank name: ' + company.bankName,
    company.bankIfsc && 'IFSC: ' + company.bankIfsc,
    company.bankAccountNo && 'Account no: ' + company.bankAccountNo]
    .filter(Boolean).flatMap(s => lines(String(s), side))
  const h = Math.max(162, 22 + 14 * words.length + (bank.length ? 34 + 14 * bank.length : 0))
  // Keep the final rows with the totals and short terms when a page break is needed.
  const terms = data.termsConditions ? lines(data.termsConditions, W) : []
  const summaryHeight = h + 14 + (terms.length ? 32 + Math.min(terms.length, 4) * 14 : 0)
  const rows = [...data.items].map(item => {
    const values = [item.name + (item.variant ? ' (' + item.variant + ')' : ''),
      item.hsnCode || '—', item.packOption, item.volumeValue, item.quantity,
      money(item.unitPrice), money(item.totalPrice)]
    const columns = values.map((v, i) => i >= 5 ? [String(v)] : lines(String(v ?? '—'), widths[i] - 10))
    const count = Math.max(...columns.map(c => c.length))
    return { columns, count, height: count * 14 + 8 }
  })
  let needsHeader = true
  for (let index = 0; index < rows.length; index++) {
    const { columns, count, height } = rows[index]
    const tail = index >= rows.length - 2
      ? rows.slice(index).reduce((sum, r) => sum + r.height, summaryHeight) : 0
    const keepTogether = !needsHeader && tail > 0 && tail + 26 < bottom - L - 32 && y + tail > bottom
    if (keepTogether || y + Math.min(height, 590) + (needsHeader ? 26 : 0) > bottom) {
      nextPage()
      needsHeader = true
    }
    if (needsHeader) { tableHead(); needsHeader = false }
    y += 4
    for (let j = 0; j < count; j++) {
      if (y + 18 > bottom) { nextPage(); tableHead(); y += 4 }
      cells(columns.map(c => c[j] || ''))
      y += 14
    }
    y += 4
    rule(y)
  }
  reserve(h + 14)
  y += 14
  label('Amount in words', L, y, side, 11, true, teal)
  words.forEach((s, i) => label(s, L, y + 19 + 14 * i, side))
  if (bank.length) {
    const top = y + 32 + words.length * 14
    label('Bank details', L, top, side, 11, true, teal)
    bank.forEach((s, i) => label(s, L, top + 19 + i * 14, side))
  }
  totals.forEach(([key, value], i) => {
    label(key, R - 202, y + i * 16, 99, 9, false, muted)
    label(money(value), R - 100, y + i * 16, 95, 9, false, ink, 'right')
  })
  doc.rect(R - 209, y + 131, 209, 30).fill(pale)
  label('Total', R - 202, y + 138, 75, 11, true, teal)
  label(money(data.total), R - 125, y + 138, 120, 11, true, teal, 'right')
  y += h
  if (terms.length) {
    reserve(35 + Math.min(terms.length, 3) * 14)
    y += 12
    label('Terms & conditions', L, y, W, 11, true, teal)
    y += 19
    for (const s of terms) { reserve(14); label(s, L, y, W, 9, false, muted); y += 14 }
  }
  footer()
  await new Promise<void>((resolve, reject) => {
    const out = fs.createWriteStream(filePath)
    out.once('finish', resolve)
    out.once('error', reject)
    doc.once('error', reject)
    doc.pipe(out)
    doc.end()
  })
  return pdfUrl
}
