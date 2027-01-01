import * as fs from 'fs'
import * as path from 'path'
import { getEnv } from '../config/index'
import { OrderRepository } from '../repositories/order.repository'
import { OrderItemRepository } from '../repositories/order_item.repository'
import { NotFoundError } from '../utils/errors'
import { logger } from '../middleware/error.handler'

export interface OrderNotificationData {
  orderId: string
  orderNumber: string
  customerName: string
  customerEmail: string
  customerPhone: string
  total: number // paise
  estimatedDelivery?: string
  status: string
  items: Array<{
    name: string
    variant: string
    packOption: string
    packSize: number
    quantity: number
    unitPrice: number // paise
    totalPrice: number // paise
  }>
}

interface EmailAttachment {
  filename: string
  content: Buffer
  contentType: string
}

function formatInr(paise: number): string {
  return `₹${(paise / 100).toFixed(2)}`
}

export class NotificationService {
  /**
   * Send order confirmation email + SMS after a payment is captured.
   * Best-effort: failures are logged but never thrown, so the webhook always acks 200.
   */
  static async sendOrderConfirmation(
    orderId: string,
    invoicePdfUrl?: string,
  ): Promise<void> {
    const order = await OrderRepository.findById(orderId)
    if (!order) {
      throw new NotFoundError(`Order ${orderId} not found`)
    }

    const items = await OrderItemRepository.findByOrderId(orderId)

    const data: OrderNotificationData = {
      orderId: order.id,
      orderNumber: order.order_number,
      customerName: order.customer_name,
      customerEmail: order.customer_email,
      customerPhone: order.customer_phone,
      total: order.total,
      estimatedDelivery: order.estimated_delivery ?? undefined,
      status: order.status,
      items: items.map((item) => ({
        name: item.name,
        variant: item.variant,
        packOption: item.pack_option,
        packSize: item.pack_size,
        quantity: item.quantity,
        unitPrice: item.unit_price,
        totalPrice: item.total_price,
      })),
    }

    // Attach the invoice PDF to the email (best-effort; never blocks the email).
    let attachment: EmailAttachment | undefined
    if (invoicePdfUrl) {
      try {
        const filePath = path.resolve(process.cwd(), invoicePdfUrl)
        if (fs.existsSync(filePath)) {
          attachment = {
            filename: `Invoice-${data.orderNumber}.pdf`,
            content: fs.readFileSync(filePath),
            contentType: 'application/pdf',
          }
        }
      } catch (err) {
        logger.warn({ orderId, invoicePdfUrl, reason: 'invoice attachment read failed' })
      }
    }

    // Send email + SMS concurrently; neither failure should propagate.
    await Promise.allSettled([
      this.sendOrderConfirmationEmail(data, attachment),
      this.sendOrderConfirmationSms(data),
    ])
  }

  /** Email: order confirmation with Order ID, items, total, estimated delivery. */
  private static async sendOrderConfirmationEmail(
    data: OrderNotificationData,
    attachment?: EmailAttachment,
  ): Promise<void> {
    const env = getEnv()
    const provider = process.env.EMAIL_PROVIDER

    if (!provider || !env.COMPANY_EMAIL || !env.SUPPORT_EMAIL) {
      logger.debug({
        orderId: data.orderId,
        reason: 'email provider not configured',
      })
      return
    }

    const subject = `Order Confirmed — ${data.orderNumber} | Bloomonade`
    const htmlBody = this.buildOrderConfirmationEmailHtml(data)
    const textBody = this.buildOrderConfirmationEmailText(data)

    switch (provider) {
      case 'resend': {
        await this.sendViaResend(data.customerEmail, subject, textBody, htmlBody, attachment)
        break
      }
      case 'sendgrid': {
        await this.sendViaSendGrid(data.customerEmail, subject, textBody, htmlBody, attachment)
        break
      }
      case 'smtp': {
        await this.sendViaSmtp(data.customerEmail, subject, textBody, htmlBody, attachment)
        break
      }
      default: {
        logger.warn({
          orderId: data.orderId,
          provider,
          reason: 'unknown email provider',
        })
      }
    }
  }

  /** SMS: order confirmation with Order ID and status tracking link. */
  private static async sendOrderConfirmationSms(
    data: OrderNotificationData,
  ): Promise<void> {
    const provider = process.env.SMS_PROVIDER

    if (!provider) {
      logger.debug({
        orderId: data.orderId,
        reason: 'sms provider not configured',
      })
      return
    }

    const body = this.buildOrderConfirmationSmsText(data)

    switch (provider) {
      case 'twilio': {
        await this.sendViaTwilio(data.customerPhone, body)
        break
      }
      case 'msg91': {
        await this.sendViaMsg91(data.customerPhone, body)
        break
      }
      case 'way2sms': {
        await this.sendViaWay2Sms(data.customerPhone, body)
        break
      }
      case 'textlocal': {
        await this.sendViaTextLocal(data.customerPhone, body)
        break
      }
      default: {
        logger.warn({
          orderId: data.orderId,
          provider,
          reason: 'unknown SMS provider',
        })
      }
    }
  }

  // -----------------------------------------------------------------------
  // Provider integrations — implement actual HTTP calls here when a provider
  // is selected. Each reads its credentials from process.env and returns void.
  // -----------------------------------------------------------------------

  private static async sendViaResend(
    to: string,
    subject: string,
    text: string,
    html: string,
    attachment?: EmailAttachment,
  ): Promise<void> {
    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) {
      throw new Error('RESEND_API_KEY not configured')
    }
    // eslint-disable-next-line no-console
    console.log('[EMAIL:RESEND] Sending order confirmation to', to, attachment ? `with attachment ${attachment.filename}` : '')
    // Example (uncomment when ready):
    // const res = await fetch('https://api.resend.com/emails', {
    //   method: 'POST',
    //   headers: {
    //     Authorization: `Bearer ${apiKey}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({
    //     from: `Bloomonade <${process.env.COMPANY_EMAIL || 'orders@bloomonade.in'}>`,
    //     to,
    //     subject,
    //     text,
    //     html,
    //     attachments: attachment ? [{
    //       filename: attachment.filename,
    //       content: attachment.content.toString('base64'),
    //       contentType: attachment.contentType,
    //     }] : [],
    //   }),
    // })
    // if (!res.ok) throw new Error(`Resend error: ${res.status}`)
  }

  private static async sendViaSendGrid(
    to: string,
    subject: string,
    text: string,
    html: string,
    attachment?: EmailAttachment,
  ): Promise<void> {
    const apiKey = process.env.SENDGRID_API_KEY
    if (!apiKey) {
      throw new Error('SENDGRID_API_KEY not configured')
    }
    // eslint-disable-next-line no-console
    console.log('[EMAIL:SENDGRID] Sending order confirmation to', to, attachment ? `with attachment ${attachment.filename}` : '')
    // Example (uncomment when ready):
    // const res = await fetch('https://api.sendgrid.com/v3/mail/send', {
    //   method: 'POST',
    //   headers: {
    //     Authorization: `Bearer ${apiKey}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({
    //     personalizations: [{ to: [{ email: to }] }],
    //     from: { email: process.env.COMPANY_EMAIL || 'orders@bloomonade.in' },
    //     subject,
    //     content: [
    //       { type: 'text/plain', value: text },
    //       { type: 'text/html', value: html },
    //     ],
    //     attachments: attachment ? [{
    //       content: attachment.content.toString('base64'),
    //       filename: attachment.filename,
    //       type: attachment.contentType,
    //       disposition: 'attachment',
    //     }] : [],
    //   }),
    // })
    // if (!res.ok) throw new Error(`SendGrid error: ${res.status}`)
  }

  private static async sendViaSmtp(
    to: string,
    subject: string,
    text: string,
    html: string,
    attachment?: EmailAttachment,
  ): Promise<void> {
    const host = process.env.SMTP_HOST
    const port = process.env.SMTP_PORT
    const user = process.env.SMTP_USER
    const pass = process.env.SMTP_PASS
    if (!host || !port || !user || !pass) {
      throw new Error('SMTP credentials not fully configured')
    }

    // nodemailer v7+ is ESM-only; dynamic import works from CommonJS/ts-node-dev
    const nodemailer = await import('nodemailer')
    const transporter = nodemailer.createTransport({
      host,
      port: Number(port),
      secure: port === '465',
      auth: { user, pass },
    })

    await transporter.sendMail({
      from: `Bloomonade <${user}>`,
      to,
      subject,
      text,
      html,
      attachments: attachment ? [{
        filename: attachment.filename,
        content: attachment.content,
        contentType: attachment.contentType,
      }] : [],
    })
  }

  private static async sendViaTwilio(to: string, body: string): Promise<void> {
    const accountSid = process.env.TWILIO_ACCOUNT_SID
    const authToken = process.env.TWILIO_AUTH_TOKEN
    const from = process.env.TWILIO_FROM_NUMBER
    if (!accountSid || !authToken || !from) {
      throw new Error('Twilio credentials not fully configured')
    }
    // eslint-disable-next-line no-console
    console.log('[SMS:TWILIO] Sending order confirmation to', to)
    // Example (uncomment when ready):
    // const res = await fetch(
    //   `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
    //   {
    //     method: 'POST',
    //     headers: {
    //       Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString('base64')}`,
    //       'Content-Type': 'application/x-www-form-urlencoded',
    //     },
    //     body: new URLSearchParams({ From: from, To: to, Body: body }),
    //   },
    // )
    // if (!res.ok) throw new Error(`Twilio error: ${res.status}`)
  }

  private static async sendViaMsg91(to: string, body: string): Promise<void> {
    const authKey = process.env.MSG91_AUTH_KEY
    const senderId = process.env.MSG91_SENDER_ID
    if (!authKey || !senderId) {
      throw new Error('Msg91 credentials not fully configured')
    }
    // eslint-disable-next-line no-console
    console.log('[SMS:MSG91] Sending order confirmation to', to)
    // Example (uncomment when ready):
    // const res = await fetch('https://api.msg91.com/api/v5/flow/', {
    //   method: 'POST',
    //   headers: { authkey: authKey, 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ template_id: process.env.MSG91_TEMPLATE_ID, recipients: [{ mobno: to, var1: body }], sender: senderId }),
    // })
    // if (!res.ok) throw new Error(`Msg91 error: ${res.status}`)
  }

  private static async sendViaWay2Sms(to: string, body: string): Promise<void> {
    const username = process.env.WAY2SMS_USERNAME
    const password = process.env.WAY2SMS_PASSWORD
    if (!username || !password) {
      throw new Error('Way2SMS credentials not fully configured')
    }
    // eslint-disable-next-line no-console
    console.log('[SMS:WAY2SMS] Sending order confirmation to', to)
  }

  private static async sendViaTextLocal(to: string, body: string): Promise<void> {
    const apiKey = process.env.TEXTLOCAL_API_KEY
    const sender = process.env.TEXTLOCAL_SENDER
    if (!apiKey || !sender) {
      throw new Error('TextLocal credentials not fully configured')
    }
    // eslint-disable-next-line no-console
    console.log('[SMS:TEXTLOCAL] Sending order confirmation to', to)
  }

  // -----------------------------------------------------------------------
  // Message templates
  // -----------------------------------------------------------------------

  private static buildOrderConfirmationEmailHtml(data: OrderNotificationData): string {
    const frontendUrl = getEnv().FRONTEND_URL ?? 'https://bloomonade.in'
    const trackUrl = `${frontendUrl}/track-order?id=${data.orderNumber}`
    const itemsHtml = data.items
      .map(
        (item) => `
      <tr>
        <td style="padding:8px; border-bottom:1px solid #e5e7eb;">${item.name} ${item.variant ? `(${item.variant})` : ''}</td>
        <td style="padding:8px; border-bottom:1px solid #e5e7eb; text-align:center;">${item.packOption} × ${item.quantity}</td>
        <td style="padding:8px; border-bottom:1px solid #e5e7eb; text-align:right;">${formatInr(item.unitPrice)}</td>
        <td style="padding:8px; border-bottom:1px solid #e5e7eb; text-align:right;">${formatInr(item.totalPrice)}</td>
      </tr>
    `,
      )
      .join('')

    return `
<!DOCTYPE html>
<html>
<body style="font-family:sans-serif; line-height:1.5; color:#111827;">
  <div style="max-width:600px; margin:0 auto; padding:24px; border:1px solid #e5e7eb; border-radius:8px;">
    <h2 style="margin-top:0;">Order Confirmed 🎉</h2>
    <p>Hi <strong>${data.customerName}</strong>,</p>
    <p>Your order <strong>${data.orderNumber}</strong> has been confirmed and payment received.</p>
    <p><strong>Total:</strong> ${formatInr(data.total)}</p>
    ${data.estimatedDelivery ? `<p><strong>Estimated delivery:</strong> ${data.estimatedDelivery}</p>` : ''}

    <table style="width:100%; border-collapse:collapse; margin:16px 0;">
      <thead>
        <tr style="text-align:left;">
          <th style="padding:8px; border-bottom:2px solid #111827;">Item</th>
          <th style="padding:8px; border-bottom:2px solid #111827; text-align:center;">Pack × Qty</th>
          <th style="padding:8px; border-bottom:2px solid #111827; text-align:right;">Unit Price</th>
          <th style="padding:8px; border-bottom:2px solid #111827; text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>${itemsHtml}</tbody>
    </table>

    <p style="margin-top:24px;">Track your order: <a href="${trackUrl}">${trackUrl}</a></p>
    <p>Need help? Contact us at <strong>${getEnv().SUPPORT_EMAIL}</strong> or <strong>${getEnv().SUPPORT_PHONE}</strong>.</p>
    <p style="color:#6b7280; font-size:14px;">Thank you for shopping with Bloomonade!</p>
  </div>
</body>
</html>
    `
  }

  private static buildOrderConfirmationEmailText(data: OrderNotificationData): string {
    const frontendUrl = getEnv().FRONTEND_URL ?? 'https://bloomonade.in'
    const trackUrl = `${frontendUrl}/track-order?id=${data.orderNumber}`
    const itemsText = data.items
      .map(
        (item) =>
          `- ${item.name} ${item.variant ? `(${item.variant})` : ''} — ${item.packOption} × ${item.quantity} — ${formatInr(item.totalPrice)}`,
      )
      .join('\n')

    return `
Order Confirmed — Bloomonade

Hi ${data.customerName},

Your order ${data.orderNumber} has been confirmed and payment received.
Total: ${formatInr(data.total)}
${data.estimatedDelivery ? `Estimated delivery: ${data.estimatedDelivery}` : ''}

Items:
${itemsText}

Track your order: ${trackUrl}

Need help? Contact us at ${getEnv().SUPPORT_EMAIL} or ${getEnv().SUPPORT_PHONE}.

Thank you for shopping with Bloomonade!
    `
  }

  private static buildOrderConfirmationSmsText(data: OrderNotificationData): string {
    return `Bloomonade: Order ${data.orderNumber} confirmed! Total ${formatInr(data.total)}. Track: ${getEnv().FRONTEND_URL ?? 'https://bloomonade.in'}/track-order?id=${data.orderNumber}`
  }
}
