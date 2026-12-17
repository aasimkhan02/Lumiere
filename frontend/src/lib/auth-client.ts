import { createAuthClient } from 'better-auth/react'

export const API_BASE_URL = import.meta.env.VITE_API_URL || ''

export const authClient = createAuthClient({
  baseURL: API_BASE_URL || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173'),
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
