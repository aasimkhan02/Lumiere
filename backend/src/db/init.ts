import mysql from 'mysql2/promise'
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
    console.log(`Empty database "${env.db.database}" is ready.`)
  } finally {
    await connection.end()
  }
}

initDatabase().catch((error) => {
  console.error('Failed to initialize MySQL database:', error)
  process.exit(1)
})
