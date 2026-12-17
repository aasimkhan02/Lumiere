import app from './app.js'
import { authPool, testDbConnection } from './config/db.js'
import { env } from './config/env.js'

const startServer = async () => {
  const isDbConnected = await testDbConnection()

  const server = app.listen(env.port, () => {
    console.log(`Lumiere API listening on http://localhost:${env.port}`)
    console.log(
      `MySQL status: ${isDbConnected ? `connected (${env.db.database})` : 'disconnected (check MySQL service & .env)'}`
    )
  })

  const shutdown = async () => {
    server.close(() => {
      authPool.end(() => {
        process.exit(0)
      })
    })
  }

  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}

startServer()
