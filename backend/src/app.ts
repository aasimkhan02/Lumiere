import { toNodeHandler } from 'better-auth/node'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { auth } from './config/auth.js'
import { env } from './config/env.js'
import accountRoutes from './routes/account.routes.js'
import healthRoutes from './routes/health.routes.js'

const app = express()

app.use(helmet())
app.use(
  cors({
    origin: env.clientOrigin,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)

app.all('/api/auth/*splat', toNodeHandler(auth))

app.use(express.json())

app.use('/api/health', healthRoutes)
app.use('/api/account', accountRoutes)

export default app
