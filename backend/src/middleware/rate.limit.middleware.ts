import type { Request, Response, NextFunction } from 'express'
import Redis from 'ioredis'

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379')

export interface RateLimitOptions {
  windowMs: number
  max: number
  keyGenerator?: (req: Request) => string
}

export function rateLimit(options: RateLimitOptions) {
  const { windowMs, max, keyGenerator = (req) => req.ip ?? 'unknown' } = options

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const key = `rate_limit:${keyGenerator(req)}`
    const now = Date.now()

    try {
      const current = await redis.get(key)

      if (!current) {
        await redis.set(key, JSON.stringify({ count: 1, resetTime: now + windowMs }), 'EX', Math.ceil(windowMs / 1000))
        res.set({
          'X-RateLimit-Limit': String(max),
          'X-RateLimit-Remaining': String(max - 1),
          'X-RateLimit-Reset': String(Math.ceil((now + windowMs) / 1000)),
        })
        return next()
      }

      const parsed = JSON.parse(current)

      if (now > parsed.resetTime) {
        await redis.set(key, JSON.stringify({ count: 1, resetTime: now + windowMs }), 'EX', Math.ceil(windowMs / 1000))
        res.set({
          'X-RateLimit-Limit': String(max),
          'X-RateLimit-Remaining': String(max - 1),
          'X-RateLimit-Reset': String(Math.ceil((now + windowMs) / 1000)),
        })
        return next()
      }

      if (parsed.count >= max) {
        res.set({
          'X-RateLimit-Limit': String(max),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': String(parsed.resetTime),
        })
        res.status(429).json({
          status: 'error',
          message: 'Too many requests, please try again later.',
        })
        return
      }

      parsed.count += 1
      await redis.set(key, JSON.stringify(parsed), 'EX', Math.ceil((parsed.resetTime - now) / 1000))

      res.set({
        'X-RateLimit-Limit': String(max),
        'X-RateLimit-Remaining': String(Math.max(0, max - parsed.count)),
        'X-RateLimit-Reset': String(parsed.resetTime),
      })

      return next()
    } catch (err) {
      // If Redis is down, allow the request through but log
      // eslint-disable-next-line no-console
      console.error('Rate limit middleware error:', err)
      return next()
    }
  }
}

export { redis as rateLimitRedis }
