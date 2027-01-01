import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import * as path from 'path'
import { getEnv } from './config/index'
import { loggerMiddleware } from './middleware/logger.middleware'
import { errorHandler } from './middleware/error.handler'
import productRoutes from './routes/product.routes'
import pincodeRoutes from './routes/pincode.routes'
import otpRoutes from './routes/otp.routes'
import orderRoutes from './routes/order.routes'
import adminRoutes from './routes/admin.routes'
import adminOrderRoutes from './routes/admin_order.routes'
import adminProductRoutes from './routes/admin_product.routes'
import invoiceRoutes from './routes/invoice.routes'
import adminInvoiceRoutes from './routes/admin_invoice.routes'
import contactRoutes from './routes/contact.routes'
import adminContactRoutes from './routes/admin_contact.routes'
import adminPincodeRoutes from './routes/admin_pincode.routes'
import reviewRoutes from './routes/review.routes'
import dashboardRoutes from './routes/dashboard.routes'
import prRoutes from './routes/pr.routes'
import { webhookRouter, default as paymentRoutes } from './routes/payment.routes'
import { rateLimit } from './middleware/rate.limit.middleware'

const env = getEnv()

export function createApp() {
  const app = express()

  // Trust proxy (for rate limiting IP behind load balancers)
  app.set('trust proxy', 1)

  // Request logging
  app.use(loggerMiddleware)

  // Security headers
  app.use(helmet())

  // CORS — restricted to frontend origin, no wildcard
  app.use(
    cors({
      origin: env.ALLOWED_ORIGINS.split(',').map((o) => o.trim()),
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  )

  // Compression
  app.use(compression())

  // Razorpay webhook — needs raw body for signature verification.
  // Must come before express.json() so the raw body is preserved
  // for HMAC verification, and before app.use('/api', prRoutes).
  app.use(
    '/api/webhooks/razorpay',
    express.raw({ type: 'application/json' }),
    webhookRouter,
  )

  // Body parsing
  app.use(express.json({ limit: '10mb' }))
  app.use(express.urlencoded({ extended: true }))

  // Rate limiting — Redis-backed, fails open if Redis is down
  // General API: 100 req / 15 min per IP
  app.use(
    '/api',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 100,
      keyGenerator: (req) => `api:general:${req.ip ?? 'unknown'}`,
    }),
  )

  // Stricter checkout rate limiting: 10 req / 15 min per IP
  app.use(
    '/api/orders',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 10,
      keyGenerator: (req) => `api:checkout:${req.ip ?? 'unknown'}`,
    }),
  )

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'bloomonade-backend', timestamp: new Date().toISOString() })
  })

  // API routes
  app.use('/api/products', productRoutes)
  app.use('/api/pincode', pincodeRoutes)
  app.use('/api/auth', otpRoutes)
  app.use('/api/orders', orderRoutes)
  app.use('/api/orders', paymentRoutes)
  app.use('/api/admin', adminRoutes)
  app.use('/api/admin/orders', adminOrderRoutes)
  app.use('/api/admin/products', adminProductRoutes)
  app.use('/api/admin/dashboard', dashboardRoutes)
  app.use('/api/invoices', invoiceRoutes)
app.use('/api/admin/invoices', adminInvoiceRoutes)
  app.use('/api/contact', contactRoutes)
  app.use('/api/admin/contacts', adminContactRoutes)
  app.use('/api/admin/pincode-zones', adminPincodeRoutes)
  app.use('/api/reviews', reviewRoutes)

  app.use('/api', prRoutes)

  // 404 for unknown routes
  app.use((_req, res) => {
    res.status(404).json({ status: 'error', message: 'Route not found' })
  })

  // Global error handler (must be last)
  app.use(errorHandler)

  return app
}
