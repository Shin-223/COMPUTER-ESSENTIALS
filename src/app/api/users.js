import { API_BASE_URL, IS_MOCK_MODE } from '../config'
import { httpJson } from '../http'
import { dbRead, dbUpdate, ensureDb } from '../mock/store'
import { getSessionHeaders } from '../../auth/session'

export async function listUsers() {
  if (!IS_MOCK_MODE) {
    return httpJson(`${API_BASE_URL}/api/users`, { headers: getSessionHeaders() })
  }

  ensureDb()
  return dbRead().profiles
}

export async function updateUserRole(id, role) {
  if (!IS_MOCK_MODE) {
    return httpJson(`${API_BASE_URL}/api/users/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: getSessionHeaders(),
      body: JSON.stringify({ role }),
    })
  }

  const now = new Date().toISOString()
  dbUpdate((db) => {
    const idx = db.profiles.findIndex((p) => p.id === id)
    if (idx >= 0) db.profiles[idx] = { ...db.profiles[idx], role, updated_at: now }
    return db
  })
}

export async function updateMyProfile(payload) {
  if (!IS_MOCK_MODE) {
    return httpJson(`${API_BASE_URL}/api/profile`, {
      method: 'PATCH',
      headers: getSessionHeaders(),
      body: JSON.stringify(payload),
    })
  }

  const now = new Date().toISOString()
  const sessionId = getSessionHeaders()['x-user-id']
  dbUpdate((db) => {
    const idx = db.profiles.findIndex((p) => p.id === sessionId)
    if (idx >= 0) db.profiles[idx] = { ...db.profiles[idx], ...payload, updated_at: now }
    return db
  })
}
