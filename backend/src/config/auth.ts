import { betterAuth } from 'better-auth'
import { fromNodeHeaders } from 'better-auth/node'
import type { NextFunction, Request, Response } from 'express'
import { authPool } from './db.js'
import { env } from './env.js'
import { sendEmail } from './mailer.js'

if (env.nodeEnv === 'production' && env.betterAuth.secret.length < 32) {
  throw new Error('BETTER_AUTH_SECRET must be at least 32 characters in production')
}

export const auth = betterAuth({
  appName: 'Lumiere',
  baseURL: env.betterAuth.url,
  secret: env.betterAuth.secret,
  database: authPool,
  trustedOrigins: [env.clientOrigin],
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: true,
    requireEmailVerification: false,
    resetPasswordTokenExpiresIn: 3600,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: 'Reset your Lumiere password',
        text: `Hi ${user.name}, reset your password using this link (valid for 1 hour): ${url}`,
        html: `<p>Hi ${user.name},</p><p>Reset your Lumiere password using the link below (valid for 1 hour):</p><p><a href="${url}">${url}</a></p>`,
      })
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    expiresIn: 3600,
    sendVerificationEmail: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: 'Verify your Lumiere email address',
        text: `Hi ${user.name}, verify your email address using this link (valid for 1 hour): ${url}`,
        html: `<p>Hi ${user.name},</p><p>Verify your Lumiere email address using the link below (valid for 1 hour):</p><p><a href="${url}">${url}</a></p>`,
      })
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,
    customRules: {
      '/sign-in/email': {
        window: 60,
        max: 10,
      },
      '/sign-up/email': {
        window: 60,
        max: 10,
      },
      '/request-password-reset': {
        window: 60,
        max: 5,
      },
    },
  },
  advanced: {
    useSecureCookies: env.nodeEnv === 'production',
    defaultCookieAttributes: {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.nodeEnv === 'production',
      path: '/',
    },
  },
})

export type AuthenticatedRequest = Request & {
  authSession?: Awaited<ReturnType<typeof auth.api.getSession>>
}

export const requireAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    })

    if (!session || !session.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required',
      })
      return
    }

    req.authSession = session
    next()
  } catch {
    res.status(401).json({
      success: false,
      message: 'Invalid or expired session',
    })
  }
}
