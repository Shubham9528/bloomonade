import crypto from 'crypto'

export function generateContactReferenceId(): string {
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 6)
  return `BLM-MSG-${suffix}`
}

export function generatePRReferenceId(): string {
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 6)
  return `BLM-PR-${suffix}`
}
