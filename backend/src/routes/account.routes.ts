import { Router } from 'express'
import { fromNodeHeaders } from 'better-auth/node'
import { auth, requireAuth, type AuthenticatedRequest } from '../config/auth.js'

const router = Router()

router.use(requireAuth)

router.get('/me', (req: AuthenticatedRequest, res) => {
  res.json({
    success: true,
    user: req.authSession!.user,
    session: {
      id: req.authSession!.session.id,
      expiresAt: req.authSession!.session.expiresAt,
    },
  })
})

router.patch('/profile', async (req: AuthenticatedRequest, res) => {
  const { name } = req.body as { name?: unknown }

  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
    res.status(400).json({
      success: false,
      message: 'Name must be between 2 and 80 characters',
    })
    return
  }

  try {
    const updated = await auth.api.updateUser({
      headers: fromNodeHeaders(req.headers),
      body: {
        name: name.trim(),
      },
    })

    res.json({
      success: true,
      user: updated,
    })
  } catch {
    res.status(400).json({
      success: false,
      message: 'Failed to update profile',
    })
  }
})

export default router
