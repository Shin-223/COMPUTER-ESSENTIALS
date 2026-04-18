import passport from 'passport'
import { Strategy as GoogleStrategy } from 'passport-google-oauth20'
import { config, isGoogleAuthConfigured } from './config.js'
import { getUserById, upsertGoogleProfile } from './services/userService.js'

export function setupPassport() {
  passport.serializeUser((user, done) => {
    done(null, user.id)
  })

  passport.deserializeUser(async (id, done) => {
    try {
      const user = await getUserById(id)
      done(null, user || false)
    } catch (error) {
      done(error)
    }
  })

  if (!isGoogleAuthConfigured) return

  passport.use(
    new GoogleStrategy(
      {
        clientID: config.googleClientId,
        clientSecret: config.googleClientSecret,
        callbackURL: config.googleCallbackUrl,
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          const user = await upsertGoogleProfile(profile)
          done(null, user)
        } catch (error) {
          done(error)
        }
      },
    ),
  )
}

export { passport }
