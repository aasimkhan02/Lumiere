import { getMigrations } from 'better-auth/db/migration'
import mysql from 'mysql2/promise'
import { auth } from '../config/auth.js'
import { authPool } from '../config/db.js'
import { env } from '../config/env.js'

const initDatabase = async () => {
  const connection = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
  })

  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${env.db.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
    )
    console.log(`Database "${env.db.database}" ensured.`)
  } finally {
    await connection.end()
  }

  const { toBeCreated, toBeAdded, runMigrations } = await getMigrations(auth.options)

  if (toBeCreated.length > 0 || toBeAdded.length > 0) {
    await runMigrations()
    console.log('Better Auth database migrations applied.')
  } else {
    console.log('Better Auth tables are already up to date.')
  }

  await new Promise<void>((resolve, reject) => {
    authPool.end((err) => {
      if (err) reject(err)
      else resolve()
    })
  })
}

initDatabase().catch((error) => {
  console.error('Failed to initialize database and run Better Auth migrations:', error)
  process.exit(1)
})
