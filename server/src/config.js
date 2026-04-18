import dotenv from 'dotenv'

dotenv.config()

function asBool(v, fallback = false) {
  if (v == null || v === '') return fallback
  return String(v).toLowerCase() === '1' || String(v).toLowerCase() === 'true'
}

export const config = {
  port: Number(process.env.PORT || 4000),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',

  useDb: asBool(process.env.USE_DB, false),

  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'computer_essentials',
    connectionLimit: Number(process.env.DB_POOL_SIZE || 10),
  },

  sessionSecret: process.env.SESSION_SECRET || 'change-me-in-env',

  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
  googleCallbackUrl: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:4000/auth/google/callback',
}

export const isGoogleAuthConfigured = Boolean(config.googleClientId && config.googleClientSecret)
