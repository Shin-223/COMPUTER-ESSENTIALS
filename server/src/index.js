import cors from 'cors'
import express from 'express'
import session from 'express-session'
import { config } from './config.js'
import { pingDb } from './db.js'
import { setupPassport, passport } from './oauth.js'
import { apiRouter } from './routes/api.js'
import { authRouter } from './authRoutes.js'

const app = express()

app.use(
  cors({
    origin: config.corsOrigin,
    credentials: true,
  }),
)
app.use(express.json())
app.use(
  session({
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
    },
  }),
)

setupPassport()
app.use(passport.initialize())
app.use(passport.session())

app.get('/api/health', async (_req, res) => {
  try {
    const db = await pingDb()
    res.json({ ok: true, ...db })
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message })
  }
})

app.use('/api', apiRouter)
app.use('/auth', authRouter)

app.use((error, _req, res, _next) => {
  console.error(error)
  res.status(500).json({ error: error.message || 'Internal server error' })
})

app.listen(config.port, () => {
  console.log(`API listening on http://localhost:${config.port}`)
  console.log(`Mode: ${config.useDb ? 'mysql' : 'mock'}`)
})
