import type { ProductDTO } from '../types'

export const FREE_DELIVERY_THRESHOLD = 99900 // ₹999 in paise
export const FLAT_DELIVERY_FEE = 7900 // ₹79 in paise

export interface PricingInputs {
  basePrice: number // paise
  volumeMultiplier: number
  packSize: number
  packDiscountPct: number
  gstRate: number
  quantity: number
  isSameState: boolean
}

export interface PricingResult {
  unitPrice: number // paise per pack after volume multiplier + pack discount
  lineTotal: number // paise for this line item (unitPrice * quantity)
  subtotal: number // paise (sum of line totals)
  discount: number // paise (pack discounts applied)
  deliveryFee: number // paise
  taxableAmount: number // paise
  cgstAmount: number // paise
  sgstAmount: number // paise
  igstAmount: number // paise
  roundOff: number // paise
  total: number // paise
}

export function computePricing(items: PricingInputs[], sellerState: string, placeOfSupply: string): PricingResult {
  let subtotal = 0
  let discount = 0

  const lineResults = items.map((item) => {
    const baseTotal = item.basePrice * item.volumeMultiplier * item.packSize
    const discountedTotal = Math.round(baseTotal * (1 - item.packDiscountPct / 100))
    const unitPrice = Math.round(discountedTotal / item.packSize) // per pack
    const lineTotal = unitPrice * item.quantity
    const itemDiscount = Math.round((baseTotal - discountedTotal) * item.quantity)

    subtotal += lineTotal
    discount += itemDiscount

    return { unitPrice, lineTotal, itemDiscount }
  })

  const isSameState = placeOfSupply === sellerState
  const gstRate = items.length > 0 ? items[0].gstRate : 0

  // All items should have same GST rate typically; use first item's rate
  const taxableAmount = subtotal // subtotal after discount, before tax
  let cgstAmount = 0
  let sgstAmount = 0
  let igstAmount = 0

  if (isSameState) {
    cgstAmount = Math.round(taxableAmount * (gstRate / 2) / 100)
    sgstAmount = Math.round(taxableAmount * (gstRate / 2) / 100)
  } else {
    igstAmount = Math.round(taxableAmount * gstRate / 100)
  }

  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : FLAT_DELIVERY_FEE

  const grossTotal = taxableAmount + cgstAmount + sgstAmount + igstAmount + deliveryFee
  const roundOff = 0 // simple: no round off for now
  const total = grossTotal + roundOff

  return {
    unitPrice: lineResults[0]?.unitPrice ?? 0,
    lineTotal: lineResults[0]?.lineTotal ?? 0,
    subtotal,
    discount,
    deliveryFee,
    taxableAmount,
    cgstAmount,
    sgstAmount,
    igstAmount,
    roundOff: roundOff,
    total,
  }
}

export function computeItemPricing(
  basePrice: number,
  volumeMultiplier: number,
  packSize: number,
  packDiscountPct: number,
  quantity: number,
) {
  const baseTotal = basePrice * volumeMultiplier * packSize
  const discountedTotal = Math.round(baseTotal * (1 - packDiscountPct / 100))
  const unitPrice = Math.round(discountedTotal / packSize)
  const lineTotal = unitPrice * quantity
  const itemDiscount = Math.round((baseTotal - discountedTotal) * quantity)

  return { unitPrice, lineTotal, itemDiscount }
}
