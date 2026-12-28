import dotenv from 'dotenv'
import { createApp } from './app'
import { closeDatabase } from './config/database'
import { closeRedis } from './config/redis'
import { getEnv } from './config/index'

// Load environment variables from .env file
dotenv.config()

const env = getEnv()
const app = createApp()

const server = app.listen(env.PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Bloomonade backend running on http://localhost:${env.PORT} (${env.NODE_ENV})`)
})

function shutdown(signal: string) {
  // eslint-disable-next-line no-console
  console.log(`Received ${signal}, shutting down gracefully...`)
  server.close(async () => {
    await closeDatabase()
    await closeRedis()
    // eslint-disable-next-line no-console
    console.log('Graceful shutdown complete')
    process.exit(0)
  })
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))

process.on('unhandledRejection', (reason: unknown) => {
  // eslint-disable-next-line no-console
  console.error('Unhandled Rejection at:', reason)
  shutdown('unhandledRejection')
})
