import { getDb, hasDb } from '../db.js'
import { mockNextId, mockNow, mockRead } from './mockStore.js'

export async function listUsers() {
  if (!hasDb()) {
    return mockRead().profiles
  }

  const db = await getDb()
  const [rows] = await db.query(
    'select id, email, full_name, role, provider, created_at, updated_at from profiles order by created_at desc',
  )
  return rows
}

export async function getUserById(id) {
  if (!hasDb()) {
    return mockRead().profiles.find((p) => p.id === id) || null
  }

  const db = await getDb()
  const [rows] = await db.query(
    'select id, email, full_name, role, provider, created_at, updated_at from profiles where id = ?',
    [id],
  )
  return rows[0] || null
}

export async function upsertGoogleProfile(googleProfile) {
  const providerId = String(googleProfile.id)
  const email = googleProfile.emails?.[0]?.value || null
  const fullName = googleProfile.displayName || null

  if (!hasDb()) {
    const db = mockRead()
    let existing = db.profiles.find((p) => p.provider === 'google' && p.id === providerId)
    if (!existing && email) {
      existing = db.profiles.find((p) => p.email === email)
    }

    const now = mockNow()
    if (existing) {
      existing.email = email || existing.email
      existing.full_name = fullName || existing.full_name
      existing.provider = 'google'
      existing.updated_at = now
      return existing
    }

    const created = {
      id: providerId || mockNextId('usr'),
      email,
      full_name: fullName,
      role: 'user',
      provider: 'google',
      created_at: now,
      updated_at: now,
    }
    db.profiles.push(created)
    return created
  }

  const mysql = await getDb()
  await mysql.query(
    `insert into profiles (id, email, full_name, role, provider)
     values (?, ?, ?, 'user', 'google')
     on duplicate key update
       email = values(email),
       full_name = values(full_name),
       provider = 'google',
       updated_at = current_timestamp`,
    [providerId, email, fullName],
  )

  const [rows] = await mysql.query(
    'select id, email, full_name, role, provider, created_at, updated_at from profiles where id = ?',
    [providerId],
  )
  return rows[0] || null
}

export async function updateUserRole(id, role) {
  if (!hasDb()) {
    const db = mockRead()
    const i = db.profiles.findIndex((p) => p.id === id)
    if (i >= 0) db.profiles[i] = { ...db.profiles[i], role, updated_at: mockNow() }
    return
  }

  const mysql = await getDb()
  await mysql.query('update profiles set role = ?, updated_at = current_timestamp where id = ?', [role, id])
}

export async function updateProfile(id, payload) {
  if (!hasDb()) {
    const db = mockRead()
    const i = db.profiles.findIndex((p) => p.id === id)
    if (i >= 0) db.profiles[i] = { ...db.profiles[i], ...payload, updated_at: mockNow() }
    return db.profiles[i] || null
  }

  const mysql = await getDb()
  await mysql.query('update profiles set full_name = ?, updated_at = current_timestamp where id = ?', [
    payload.full_name || null,
    id,
  ])
  const [rows] = await mysql.query('select id, email, full_name, role, provider, created_at, updated_at from profiles where id = ?', [id])
  return rows[0] || null
}
