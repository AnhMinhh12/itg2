import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'
import pg from 'pg'

const { Pool } = pg
const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '..', '.env') })

let pool = null

export function getDbConfig() {
  return {
    host: (process.env.DB_HOST || process.env.HTMP_DB_HOST || '').trim(),
    port: Number(process.env.DB_PORT || process.env.HTMP_DB_PORT || 5432),
    user: (process.env.DB_USER || process.env.HTMP_DB_USER || '').trim(),
    password: process.env.DB_PASS ?? process.env.DB_PASSWORD ?? process.env.HTMP_DB_PASSWORD ?? '',
    database: (process.env.DB_NAME || process.env.HTMP_DB_NAME || '').trim(),
    schema: (process.env.DB_SCHEMA || process.env.HTMP_DB_SCHEMA || 'public').trim(),
    ssl: (process.env.DB_SSL || '').toLowerCase() === 'true' ? { rejectUnauthorized: false } : false,
  }
}

export function isDbConfigured() {
  const cfg = getDbConfig()
  return Boolean(cfg.host && cfg.user && cfg.database)
}

export function getPool() {
  if (!isDbConfigured()) {
    throw new Error(
      'PostgreSQL chưa được cấu hình trong backend/.env (cần DB_HOST/HTMP_DB_HOST, DB_USER/HTMP_DB_USER, DB_NAME/HTMP_DB_NAME).'
    )
  }
  if (!pool) {
    const cfg = getDbConfig()
    pool = new Pool({
      host: cfg.host,
      port: cfg.port,
      user: cfg.user,
      password: cfg.password,
      database: cfg.database,
      ssl: cfg.ssl,
      max: 10,
      connectionTimeoutMillis: 8000,
      idleTimeoutMillis: 30000,
      statement_timeout: 15000,
      // Enforce READ-ONLY at the PostgreSQL session level for 100% safety
      options: '-c default_transaction_read_only=on',
    })
  }
  return pool
}

export async function testConnection() {
  const p = getPool()
  const { rows } = await p.query(
    'SELECT current_database() AS db, current_schema() AS schema, version() AS version, 1 AS ok'
  )
  return rows[0]
}
