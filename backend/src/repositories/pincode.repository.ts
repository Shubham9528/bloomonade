import { BaseRepository } from './base.repository'
import type { CheckPincodeResult, PincodeZoneDTO } from '../types'

export class PincodeRepository extends BaseRepository {
  static async checkPincode(rawPincode: string): Promise<CheckPincodeResult> {
    const normalized = rawPincode.replace(/\s+/g, '').trim()

    if (!/^\d{6}$/.test(normalized)) {
      return {
        valid: false,
        available: false,
        pincode: normalized,
        message: 'Please enter a valid 6-digit Indian pincode.',
      }
    }

    if (!/^[1-8]\d{5}$/.test(normalized)) {
      return {
        valid: false,
        available: false,
        pincode: normalized,
        message: 'Enter a valid serviceable Indian pincode starting with 1–8.',
      }
    }

    // Check unserviceable: ending in 000
    if (normalized.endsWith('000')) {
      return {
        valid: true,
        available: false,
        pincode: normalized,
        message: `Sorry, chilled delivery is currently unavailable for pincode ${normalized}.`,
      }
    }

    // Match first 1-3 digits against pincode_zones prefixes
    // Try 3 digits, then 2, then 1
    for (let len = 3; len >= 1; len--) {
      const prefix = normalized.substring(0, len)
      const zone = await this.findByPrefixMatch(prefix)
      if (zone) {
        if (zone.zone === 'unserviceable') {
          return {
            valid: true,
            available: false,
            pincode: normalized,
            zone: zone.zone,
            regionLabel: zone.regionLabel,
            deliveryFee: zone.deliveryFee,
            estimatedDelivery: zone.estimatedDelivery,
            message: `Sorry, chilled delivery is currently unavailable for pincode ${normalized}.`,
          }
        }
        return {
          valid: true,
          available: true,
          pincode: normalized,
          zone: zone.zone,
          regionLabel: zone.regionLabel,
          deliveryFee: zone.deliveryFee,
          estimatedDelivery: zone.estimatedDelivery,
          message: `Delivery available to ${normalized} (${zone.regionLabel}) · Expected in ${zone.estimatedDelivery}.`,
        }
      }
    }

    return {
      valid: true,
      available: true,
      pincode: normalized,
      zone: 'non-metro',
      regionLabel: 'Pan-India Serviceable Zone',
      deliveryFee: 7900,
      estimatedDelivery: '3–5 business days',
      message: `Delivery available to ${normalized} (Pan-India Serviceable Zone) · Expected in 3–5 business days.`,
    }
  }

  private static async findByPrefixMatch(prefix: string): Promise<PincodeZoneDTO | null> {
    const result = await this.query(
      `SELECT id, pincode_prefix as "pincodePrefix", zone, region_label as "regionLabel",
              delivery_fee as "deliveryFee", estimated_delivery as "estimatedDelivery", is_active as "isActive"
       FROM pincode_zones
       WHERE is_active = TRUE
         AND $1 LIKE pincode_prefix || '%'
       ORDER BY LENGTH(pincode_prefix) DESC
       LIMIT 1`,
      [prefix],
    )

    if (result.rows.length === 0) return null

    const row = result.rows[0]
    return {
      id: row.id,
      pincodePrefix: row.pincodePrefix,
      zone: row.zone,
      regionLabel: row.regionLabel,
      deliveryFee: row.deliveryFee,
      estimatedDelivery: row.estimatedDelivery,
      isActive: row.isActive,
    }
  }

  static async findByPrefix(pincodePrefix: string): Promise<PincodeZoneDTO | null> {
    const result = await this.query(
      `SELECT id, pincode_prefix as "pincodePrefix", zone, region_label as "regionLabel",
              delivery_fee as "deliveryFee", estimated_delivery as "estimatedDelivery", is_active as "isActive"
       FROM pincode_zones
       WHERE pincode_prefix = $1`,
      [pincodePrefix],
    )
    return result.rows[0] as PincodeZoneDTO | null
  }

  static async listAll({
    limit = 50,
    offset = 0,
  }: { limit?: number; offset?: number } = {}): Promise<PincodeZoneDTO[]> {
    const result = await this.query(
      `SELECT id, pincode_prefix as "pincodePrefix", zone, region_label as "regionLabel",
              delivery_fee as "deliveryFee", estimated_delivery as "estimatedDelivery", is_active as "isActive"
       FROM pincode_zones
       ORDER BY created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset],
    )
    return result.rows as PincodeZoneDTO[]
  }

  static async create(data: {
    pincodePrefix: string
    zone: string
    regionLabel: string
    deliveryFee: number
    estimatedDelivery?: string
    isActive?: boolean
  }): Promise<PincodeZoneDTO> {
    const result = await this.query(
      `INSERT INTO pincode_zones (pincode_prefix, zone, region_label, delivery_fee, estimated_delivery, is_active)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, pincode_prefix as "pincodePrefix", zone, region_label as "regionLabel",
                 delivery_fee as "deliveryFee", estimated_delivery as "estimatedDelivery", is_active as "isActive"`,
      [
        data.pincodePrefix,
        data.zone,
        data.regionLabel,
        data.deliveryFee,
        data.estimatedDelivery ?? null,
        data.isActive ?? true,
      ],
    )
    return result.rows[0] as PincodeZoneDTO
  }

  static async findById(id: string): Promise<PincodeZoneDTO | null> {
    const result = await this.query(
      `SELECT id, pincode_prefix as "pincodePrefix", zone, region_label as "regionLabel",
              delivery_fee as "deliveryFee", estimated_delivery as "estimatedDelivery", is_active as "isActive"
       FROM pincode_zones
       WHERE id = $1`,
      [id],
    )
    return result.rows[0] as PincodeZoneDTO | null
  }

  static async updateById(
    id: string,
    data: {
      pincodePrefix?: string
      zone?: string
      regionLabel?: string
      deliveryFee?: number
      estimatedDelivery?: string
      isActive?: boolean
    },
  ): Promise<PincodeZoneDTO | null> {
    const fields: string[] = []
    const values: unknown[] = []
    let paramIdx = 1

    if (data.pincodePrefix !== undefined) {
      fields.push(`pincode_prefix = $${paramIdx++}`)
      values.push(data.pincodePrefix)
    }
    if (data.zone !== undefined) {
      fields.push(`zone = $${paramIdx++}`)
      values.push(data.zone)
    }
    if (data.regionLabel !== undefined) {
      fields.push(`region_label = $${paramIdx++}`)
      values.push(data.regionLabel)
    }
    if (data.deliveryFee !== undefined) {
      fields.push(`delivery_fee = $${paramIdx++}`)
      values.push(data.deliveryFee)
    }
    if (data.estimatedDelivery !== undefined) {
      fields.push(`estimated_delivery = $${paramIdx++}`)
      values.push(data.estimatedDelivery)
    }
    if (data.isActive !== undefined) {
      fields.push(`is_active = $${paramIdx++}`)
      values.push(data.isActive)
    }

    if (fields.length === 0) {
      return this.findById(id)
    }

    values.push(id)
    const result = await this.query(
      `UPDATE pincode_zones
       SET ${fields.join(', ')}
       WHERE id = $${paramIdx}
       RETURNING id, pincode_prefix as "pincodePrefix", zone, region_label as "regionLabel",
                 delivery_fee as "deliveryFee", estimated_delivery as "estimatedDelivery", is_active as "isActive"`,
      values,
    )
    return result.rows[0] as PincodeZoneDTO | null
  }

  static async deactivateById(id: string): Promise<PincodeZoneDTO | null> {
    const result = await this.query(
      `UPDATE pincode_zones
       SET is_active = FALSE
       WHERE id = $1
       RETURNING id, pincode_prefix as "pincodePrefix", zone, region_label as "regionLabel",
                 delivery_fee as "deliveryFee", estimated_delivery as "estimatedDelivery", is_active as "isActive"`,
      [id],
    )
    return result.rows[0] as PincodeZoneDTO | null
  }
}
