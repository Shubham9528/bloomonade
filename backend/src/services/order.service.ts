import { getPool, getClient, query } from '../config/database'
import { OrderRepository } from '../repositories/order.repository'
import { OrderItemRepository } from '../repositories/order_item.repository'
import { ProductRepository } from '../repositories/product.repository'
import { PincodeRepository } from '../repositories/pincode.repository'
import { generateOrderNumber } from '../utils/orderNumber'
import { computeItemPricing, computePricing, type PricingInputs } from '../utils/pricing'
import { OTPService } from './otp.service'
import { NotFoundError, ConflictError } from '../utils/errors'

export interface CartItemInput {
  productId: string
  variant: string
  packOption: string
  packSize: number
  volumeValue: string
  volumeLabel: string
  volumeMultiplier: number
  quantity: number
}

export interface CheckoutInput {
  customerName: string
  customerEmail: string
  customerPhone: string
  billingAddress: Record<string, unknown>
  shippingAddress: Record<string, unknown>
  items: CartItemInput[]
  otpToken: string
  notes?: string
  placeOfSupply?: string
  customerGstn?: string
}

export interface CheckoutResult {
  orderId: string
  orderNumber: string
  total: number
  paymentStatus: string
  status: string
}

export class OrderService {
  static async placeOrder(input: CheckoutInput): Promise<CheckoutResult> {
    const {
      customerName,
      customerEmail,
      customerPhone,
      billingAddress,
      shippingAddress,
      items,
      otpToken,
      notes,
      placeOfSupply,
      customerGstn,
    } = input

    // 1. Validate OTP token against Redis
    const isOTPValid = await OTPService.verifyOTPToken(customerEmail, otpToken)
    if (!isOTPValid) {
      throw new NotFoundError('Invalid or expired OTP verification. Please verify OTP again.')
    }

    // 2. Validate pincode from shipping address
    const shippingPincode = String((shippingAddress as Record<string, unknown>).pincode ?? '')
    const pincodeResult = await PincodeRepository.checkPincode(shippingPincode)
    if (!pincodeResult.available) {
      throw new ConflictError(pincodeResult.message || 'Delivery not available for this pincode.')
    }

    const estimatedDelivery = pincodeResult.estimatedDelivery ?? null

    // 3. Fetch products and compute pricing inside a transaction
    const client = await getClient()
    try {
      await client.query('BEGIN')

      // Lock product rows for stock check (match by variant string, since frontend
      // may send a folkData variant key rather than a backend UUID)
      const productIds = items.map((item) => item.variant)
      const productResult = await client.query(
        `SELECT id, variant, name, price, original_price, volume_options, gst_rate, stock
         FROM products
         WHERE variant = ANY($1::text[])
         FOR UPDATE`,
        [productIds],
      )

      const products = new Map(
        productResult.rows.map((row: any) => [row.variant, row]),
      )

      // Validate each item and compute pricing
      const sellerState = process.env.SELLER_STATE || 'Gujarat'
      const pricingInputs: PricingInputs[] = []
      const orderItems: Array<{
        productId: string
        variant: string
        name: string
        packOption: string
        packSize: number
        volumeValue: string
        volumeLabel: string
        volumeMultiplier: number
        quantity: number
        unitPrice: number
        totalPrice: number
      }> = []

      for (const item of items) {
        const product = products.get(item.variant)
        if (!product) {
          throw new NotFoundError(`Product ${item.variant} not found`)
        }

        if (product.stock < item.quantity) {
          throw new ConflictError(
            `Insufficient stock for ${product.name}. Available: ${product.stock}`,
          )
        }

        // Find volume option
        const volumeOptions: Array<{ value: string; label: string; priceMultiplier: number }> =
          product.volume_options ?? []
        const volumeOption = volumeOptions.find((v) => v.value === item.volumeValue)
        if (!volumeOption) {
          throw new NotFoundError(
            `Volume option ${item.volumeValue} not found for ${product.name}`,
          )
        }

        const packDiscountPct = item.packOption === '4-pack' ? 5 : item.packOption === '12-pack' ? 10 : 0

        const itemPricing = computeItemPricing(
          product.price,
          volumeOption.priceMultiplier,
          item.packSize,
          packDiscountPct,
          item.quantity,
        )

        pricingInputs.push({
          basePrice: product.price,
          volumeMultiplier: volumeOption.priceMultiplier,
          packSize: item.packSize,
          packDiscountPct,
          gstRate: Number(product.gst_rate ?? 5),
          quantity: item.quantity,
          isSameState: placeOfSupply === sellerState,
        })

        orderItems.push({
          productId: product.id,
          variant: item.variant,
          name: product.name,
          packOption: item.packOption,
          packSize: item.packSize,
          volumeValue: item.volumeValue,
          volumeLabel: item.volumeLabel,
          volumeMultiplier: volumeOption.priceMultiplier,
          quantity: item.quantity,
          unitPrice: itemPricing.unitPrice,
          totalPrice: itemPricing.lineTotal,
        })
      }

      const orderPricing = computePricing(pricingInputs, sellerState, placeOfSupply ?? '')

      // 4. Create order
      const orderNumber = generateOrderNumber()
      const order = await client.query(
        `INSERT INTO orders (
          order_number, customer_name, customer_email, customer_phone,
          status, payment_status,
          subtotal, discount, delivery_fee, taxable_amount,
          cgst_amount, sgst_amount, igst_amount, round_off, total,
          billing_address, shipping_address, place_of_supply, customer_gstn, notes, estimated_delivery
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15,
          $16, $17, $18, $19, $20, $21
        ) RETURNING id, order_number, total, payment_status, status, estimated_delivery`,
        [
          orderNumber,
          customerName,
          customerEmail,
          customerPhone,
          'pending',
          'unpaid',
          orderPricing.subtotal,
          orderPricing.discount,
          orderPricing.deliveryFee,
          orderPricing.taxableAmount,
          orderPricing.cgstAmount,
          orderPricing.sgstAmount,
          orderPricing.igstAmount,
          orderPricing.roundOff,
          orderPricing.total,
          JSON.stringify(billingAddress),
          JSON.stringify(shippingAddress),
          placeOfSupply ?? null,
          customerGstn ?? null,
          notes ?? null,
          estimatedDelivery,
        ],
      )

      const orderRow = order.rows[0]
      const orderId = orderRow.id

      // 5. Create order items
      const itemValues: unknown[] = []
      const itemPlaceholders: string[] = []
      let paramIdx = 1

      for (const item of orderItems) {
        itemPlaceholders.push(
          `($${paramIdx++}, $${paramIdx++}, $${paramIdx++}, $${paramIdx++}, ` +
          `$${paramIdx++}, $${paramIdx++}, $${paramIdx++}, $${paramIdx++}, ` +
          `$${paramIdx++}, $${paramIdx++}, $${paramIdx++}, $${paramIdx++})`
        )
        itemValues.push(
          orderId,
          item.productId,
          item.variant,
          item.name,
          item.packOption,
          item.packSize,
          item.volumeValue,
          item.volumeLabel,
          item.volumeMultiplier,
          item.quantity,
          item.unitPrice,
          item.totalPrice,
        )
      }

      await client.query(
        `INSERT INTO order_items (
          order_id, product_id, variant, name, pack_option, pack_size,
          volume_value, volume_label, volume_multiplier, quantity,
          unit_price, total_price
        ) VALUES ${itemPlaceholders.join(', ')}`,
        itemValues,
      )

      // 6. Decrement stock
      for (const item of items) {
        const product = products.get(item.variant)
        await client.query(
          `UPDATE products SET stock = stock - $1 WHERE id = $2 AND stock >= $1`,
          [item.quantity, product.id],
        )
      }

      await client.query('COMMIT')

      // Consume OTP token after successful order
      await OTPService.consumeOTPToken(customerEmail)

      return {
        orderId,
        orderNumber: orderRow.order_number,
        total: orderRow.total,
        paymentStatus: orderRow.payment_status,
        status: orderRow.status,
      }
    } catch (err) {
      await client.query('ROLLBACK')
      throw err
    } finally {
      client.release()
    }
  }
}
