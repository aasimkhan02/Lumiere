import { env } from './env.js'

export const USER_ROLE = 'user' as const
export const ADMIN_ROLE = 'admin' as const

export const DESIGNATED_ADMIN = {
  name: env.admin.name,
  email: env.admin.email,
} as const

export interface RoleBearingUser {
  role?: string | null
  banned?: boolean | null
}

export const hasAdminRole = (user?: RoleBearingUser | null): boolean => {
  if (!user || user.banned) {
    return false
  }

  if (typeof user.role !== 'string') {
    return false
  }

  return user.role
    .split(',')
    .map((role) => role.trim())
    .includes(ADMIN_ROLE)
}
