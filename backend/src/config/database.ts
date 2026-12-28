import { Pool, type PoolClient } from 'pg'

let pool: Pool | null = null

export function getPool(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    })

    pool.on('error', (err: Error) => {
      // eslint-disable-next-line no-console
      console.error('Unexpected pg pool error:', err)
    })
  }
  return pool
}

export async function query(text: string, params?: unknown[]): Promise<import('pg').QueryResult> {
  const start = Date.now()
  const result = await getPool().query(text, params)
  const duration = Date.now() - start
  // eslint-disable-next-line no-console
  console.log(`Executed query ${text.substring(0, 60)}... in ${duration}ms`)
  return result
}

export async function getClient(): Promise<PoolClient> {
  return getPool().connect()
}

export async function closeDatabase(): Promise<void> {
  if (pool) {
    await pool.end()
    pool = null
  }
}
