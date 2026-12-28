import crypto from 'crypto'

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

export function generateOrderNumber(): string {
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 5)
  return `BLO-${suffix}`
}
