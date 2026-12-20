import { adminClient } from 'better-auth/client/plugins'
import { createAuthClient } from 'better-auth/react'

export const API_BASE_URL = import.meta.env.VITE_API_URL || ''

export const authClient = createAuthClient({
  baseURL:
    API_BASE_URL ||
    (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173'),
  plugins: [adminClient()],
  fetchOptions: {
    credentials: 'include',
  },
})

export const {
  useSession,
  signIn,
  signUp,
  signOut,
  requestPasswordReset,
  resetPassword,
  sendVerificationEmail,
} = authClient

export const isAdminUser = (user?: { role?: string | null; banned?: boolean | null } | null): boolean => {
  if (!user || user.banned || typeof user.role !== 'string') {
    return false
  }

  return user.role
    .split(',')
    .map((role) => role.trim())
    .includes('admin')
}
