import jwt from 'jsonwebtoken'
import { getEnv } from '../config/index'

export interface JWTPayload {
  adminId: string
  email: string
  role: string
}

export function signToken(payload: JWTPayload): string {
  const env = getEnv()
  const secret = env.JWT_SECRET as jwt.Secret
  if (!secret) {
    throw new Error('JWT_SECRET is not configured')
  }
  return jwt.sign(payload, secret, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    issuer: 'bloomonade',
  })
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    const env = getEnv()
    const secret = env.JWT_SECRET
    if (!secret) {
      return null
    }
    const decoded = jwt.verify(token, secret, {
      issuer: 'bloomonade',
    }) as unknown as JWTPayload
    return decoded
  } catch {
    return null
  }
}
