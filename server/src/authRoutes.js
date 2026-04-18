import express from 'express'
import { config, isGoogleAuthConfigured } from './config.js'
import { passport } from './oauth.js'

export const authRouter = express.Router()

authRouter.get('/google', (req, res, next) => {
  if (!isGoogleAuthConfigured) {
    return res.status(500).json({
      error: 'Google OAuth is not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in server/.env',
    })
  }

  return passport.authenticate('google', { scope: ['profile', 'email'] })(req, res, next)
})

authRouter.get(
  '/google/callback',
  passport.authenticate('google', {
    failureRedirect: `${config.corsOrigin}/login`,
    session: true,
  }),
  (_req, res) => {
    res.redirect(`${config.corsOrigin}/products`)
  },
)

authRouter.get('/me', (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Not authenticated' })
  return res.json(req.user)
})

authRouter.get('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err)
    req.session.destroy(() => {
      res.redirect(config.corsOrigin)
    })
  })
})
