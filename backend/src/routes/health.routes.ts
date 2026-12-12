import { Router } from 'express'
import { testDbConnection } from '../config/db.js'

const router = Router()

router.get('/', async (_req, res) => {
  const isDbConnected = await testDbConnection()

  res.status(isDbConnected ? 200 : 503).json({
    success: isDbConnected,
    service: 'lumiere-backend',
    database: isDbConnected ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  })
})

export default router
