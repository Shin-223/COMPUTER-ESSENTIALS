const KEY = 'computer-essentials.mockdb.v1'

function safeParse(json, fallback) {
  try {
    const v = JSON.parse(json)
    return v ?? fallback
  } catch {
    return fallback
  }
}

export function loadMockDb() {
  const raw = localStorage.getItem(KEY)
  const parsed = raw ? safeParse(raw, null) : null
  return parsed
}

export function saveMockDb(db) {
  localStorage.setItem(KEY, JSON.stringify(db))
}

export function initMockDb(seed) {
  const existing = loadMockDb()
  if (existing) return existing
  saveMockDb(seed)
  return seed
}
