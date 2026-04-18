import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { API_BASE_URL, IS_MOCK_MODE } from '../app/config'
import { dbRead, dbUpdate, ensureDb } from '../app/mock/store'

const AuthContext = createContext(null)
const SESSION_KEY = 'computer-essentials.session.v1'

async function fetchMe() {
  const base = API_BASE_URL || ''
  const res = await fetch(`${base}/auth/me`, {
    credentials: 'include',
  })

  if (res.status === 401) return null
  if (!res.ok) throw new Error(`Failed to load session (${res.status})`)
  return res.json()
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase()
}

function applyMockSession(profile, setUser, setProfile) {
  localStorage.setItem(SESSION_KEY, profile.id)
  setUser({ id: profile.id, email: profile.email })
  setProfile(profile)
}

export function AuthProvider({ children }) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    let mounted = true

    async function init() {
      try {
        setError(null)

        if (!IS_MOCK_MODE) {
          const me = await fetchMe()
          if (!mounted) return

          if (me) {
            setUser({ id: me.id, email: me.email })
            setProfile(me)
          } else {
            setUser(null)
            setProfile(null)
          }
          return
        }

        ensureDb()
        const raw = localStorage.getItem(SESSION_KEY)
        if (!raw) {
          if (!mounted) return
          setUser(null)
          setProfile(null)
          return
        }

        const db = dbRead()
        const p = db.profiles.find((x) => x.id === raw) || null

        if (!mounted) return
        setUser(p ? { id: p.id, email: p.email } : null)
        setProfile(p)
      } catch (e) {
        if (!mounted) return
        setError(e)
      } finally {
        if (!mounted) return
        setLoading(false)
      }
    }

    init()

    return () => {
      mounted = false
    }
  }, [])

  const loginWithGoogle = useCallback(async () => {
    setError(null)

    if (!IS_MOCK_MODE) {
      const base = API_BASE_URL || window.location.origin
      window.location.href = `${base}/auth/google`
      return
    }

    const next = profile?.id === 'demo-user' ? 'demo-admin' : 'demo-user'
    const db = dbRead()
    const nextProfile = db.profiles.find((p) => p.id === next)
    if (!nextProfile) {
      setError(new Error('Demo account not found.'))
      return
    }

    applyMockSession(nextProfile, setUser, setProfile)
    window.location.href = '/products'
  }, [profile])

  const loginWithEmail = useCallback(async ({ email, password }) => {
    setError(null)

    const normalizedEmail = normalizeEmail(email)
    if (!normalizedEmail || !password) {
      throw new Error('Email and password are required.')
    }

    if (!IS_MOCK_MODE) {
      const base = API_BASE_URL || ''
      const res = await fetch(`${base}/auth/local/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail, password }),
      })

      const data = await res.json().catch(() => null)
      if (!res.ok) throw new Error(data?.error || 'Login failed')

      const me = await fetchMe()
      if (me) {
        setUser({ id: me.id, email: me.email })
        setProfile(me)
      }
      return
    }

    ensureDb()
    const db = dbRead()
    const found = db.profiles.find((p) => normalizeEmail(p.email) === normalizedEmail)
    if (!found) throw new Error('Account not found.')

    const expectedPassword = found.password || (found.id === 'demo-user' || found.id === 'demo-admin' ? 'demo123' : null)
    if (!expectedPassword || expectedPassword !== password) {
      throw new Error('Invalid email or password.')
    }

    applyMockSession(found, setUser, setProfile)
  }, [])

  const signupWithEmail = useCallback(async ({ fullName, email, password }) => {
    setError(null)

    const normalizedEmail = normalizeEmail(email)
    const safeName = String(fullName || '').trim()

    if (!safeName || !normalizedEmail || !password) {
      throw new Error('Full name, email, and password are required.')
    }

    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters.')
    }

    if (!IS_MOCK_MODE) {
      const base = API_BASE_URL || ''
      const res = await fetch(`${base}/auth/local/signup`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName: safeName, email: normalizedEmail, password }),
      })

      const data = await res.json().catch(() => null)
      if (!res.ok) throw new Error(data?.error || 'Sign up failed')

      const me = await fetchMe()
      if (me) {
        setUser({ id: me.id, email: me.email })
        setProfile(me)
      }
      return
    }

    ensureDb()
    let created = null

    dbUpdate((db) => {
      const exists = db.profiles.some((p) => normalizeEmail(p.email) === normalizedEmail)
      if (exists) {
        throw new Error('Email is already registered.')
      }

      const now = new Date().toISOString()
      created = {
        id: crypto.randomUUID?.() || `usr-${Math.random().toString(36).slice(2, 10)}`,
        email: normalizedEmail,
        full_name: safeName,
        role: 'user',
        provider: 'local',
        password,
        created_at: now,
        updated_at: now,
      }

      db.profiles.push(created)
      return db
    })

    if (!created) throw new Error('Could not create account.')
    applyMockSession(created, setUser, setProfile)
  }, [])

  const logout = useCallback(async () => {
    setError(null)
    localStorage.removeItem(SESSION_KEY)
    setUser(null)
    setProfile(null)

    if (!IS_MOCK_MODE) {
      try {
        const base = API_BASE_URL || ''
        await fetch(`${base}/auth/logout`, {
          method: 'GET',
          credentials: 'include',
          redirect: 'follow',
        })
      } catch {
        // Keep local logout behavior even if backend logout endpoint fails.
      }
    }

    window.location.href = '/'
  }, [])

  const value = useMemo(
    () => ({
      loading,
      error,
      session: null,
      user,
      profile,
      loginWithGoogle,
      loginWithEmail,
      signupWithEmail,
      logout,
    }),
    [loading, error, user, profile, loginWithGoogle, loginWithEmail, signupWithEmail, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>.')
  return ctx
}
