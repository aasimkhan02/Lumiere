import { betterAuth } from 'better-auth'
import { fromNodeHeaders } from 'better-auth/node'
import { admin } from 'better-auth/plugins'
import type { NextFunction, Request, Response } from 'express'
import { MysqlDialect } from 'kysely'
import { ADMIN_ROLE, USER_ROLE, hasAdminRole } from './admin.js'
import { authPool } from './db.js'
import { env } from './env.js'
import { sendEmail } from './mailer.js'

const isWeakPlaceholderSecret = (secret: string): boolean => {
  const lower = secret.toLowerCase()
  return (
    secret.length < 32 ||
    lower.includes('replace_with') ||
    lower.includes('changeme') ||
    lower.includes('your_')
  )
}

if (env.nodeEnv === 'production' && isWeakPlaceholderSecret(env.betterAuth.secret)) {
  throw new Error(
    'BETTER_AUTH_SECRET must be a cryptographically random secret of at least 32 characters in production'
  )
}

const escapeHtml = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')

export const auth = betterAuth({
  appName: 'Lumiere',
  baseURL: env.betterAuth.url,
  secret: env.betterAuth.secret,
  database: {
    dialect: new MysqlDialect({ pool: authPool }),
    type: 'mysql',
    transaction: true,
  },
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
        html: `<p>Hi ${escapeHtml(user.name)},</p><p>Reset your Lumiere password using the link below (valid for 1 hour):</p><p><a href="${escapeHtml(url)}">${escapeHtml(url)}</a></p>`,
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
        html: `<p>Hi ${escapeHtml(user.name)},</p><p>Verify your Lumiere email address using the link below (valid for 1 hour):</p><p><a href="${escapeHtml(url)}">${escapeHtml(url)}</a></p>`,
      })
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  plugins: [
    admin({
      defaultRole: USER_ROLE,
      adminRoles: [ADMIN_ROLE],
    }),
  ],
  rateLimit: {
    enabled: true,
    storage: 'database',
    modelName: 'rate_limit',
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
    ipAddress: {
      ipAddressHeaders: ['x-real-ip'],
    },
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
  } catch (error) {
    console.error('Session verification error:', error)
    res.status(503).json({
      success: false,
      message: 'Authentication service temporarily unavailable',
    })
  }
}

export const requireAdmin = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  await requireAuth(req, res, () => {
    const user = req.authSession?.user

    if (!hasAdminRole(user)) {
      res.status(403).json({
        success: false,
        message: 'Admin privileges required',
      })
      return
    }

    next()
  })
}
