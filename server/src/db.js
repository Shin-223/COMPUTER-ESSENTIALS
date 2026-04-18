import mysql from 'mysql2/promise'
import { config } from './config.js'

let pool = null

export function hasDb() {
  return config.useDb
}

export async function getDb() {
  if (!config.useDb) return null
  if (pool) return pool

  pool = mysql.createPool({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    database: config.db.database,
    waitForConnections: true,
    connectionLimit: config.db.connectionLimit,
    namedPlaceholders: true,
  })

  return pool
}

export async function pingDb() {
  if (!config.useDb) return { ok: true, mode: 'mock' }
  const db = await getDb()
  await db.query('select 1 as ok')
  return { ok: true, mode: 'mysql' }
}
