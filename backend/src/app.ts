import { toNodeHandler } from 'better-auth/node'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { auth } from './config/auth.js'
import { env } from './config/env.js'
import { PRODUCT_UPLOADS_DIR } from './config/uploads.js'
import accountRoutes from './routes/account.routes.js'
import adminRoutes from './routes/admin.routes.js'
import healthRoutes from './routes/health.routes.js'
import productsRoutes from './routes/products.routes.js'

const app = express()

if (env.trustProxy) {
  app.set('trust proxy', 1)
}

app.use(helmet())
app.use(
  cors({
    origin: env.clientOrigin,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)

app.use('/api/auth/*splat', (req, _res, next) => {
  // Always derive client IP from Express (respecting trust proxy config) to prevent header spoofing.
  const clientIp = req.ip || req.socket.remoteAddress || ''
  delete req.headers['x-real-ip']
  if (clientIp) {
    req.headers['x-real-ip'] = clientIp
  }
  next()
})

app.all('/api/auth/*splat', toNodeHandler(auth))

app.use(express.json({ limit: '100kb' }))

app.use(
  '/uploads/products',
  (_req, res, next) => {
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    next()
  },
  express.static(PRODUCT_UPLOADS_DIR, {
    index: false,
    dotfiles: 'ignore',
    maxAge: '365d',
    immutable: true,
    fallthrough: false,
  })
)

app.use('/api/health', healthRoutes)
app.use('/api/account', accountRoutes)
app.use('/api/products', productsRoutes)
app.use('/api/admin', adminRoutes)

export default app
