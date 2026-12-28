import { PoolClient } from 'pg'
import { query, getPool } from '../config/database'

export abstract class BaseRepository {
  protected static async query(text: string, params?: unknown[]) {
    return query(text, params)
  }

  protected static async getClient(): Promise<PoolClient> {
    return getPool().connect()
  }
}
