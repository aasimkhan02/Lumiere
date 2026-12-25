import mysql from 'mysql2'
import { env } from './env.js'

const isLocalDbHost = (host: string): boolean => {
  const normalized = host.trim().toLowerCase()
  return normalized === '127.0.0.1' || normalized === 'localhost' || normalized === '::1'
}

export const getDbConnectionSecurityOptions = () =>
  env.db.ssl
    ? {
        ssl: {
          minVersion: 'TLSv1.2' as const,
          rejectUnauthorized: true,
        },
      }
    : isLocalDbHost(env.db.host)
      ? {
          allowPublicKeyRetrieval: true,
        }
      : {}

export const authPool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.database,
  ...getDbConnectionSecurityOptions(),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
})

export const pool = authPool.promise()

export const testDbConnection = async (): Promise<boolean> => {
  try {
    const connection = await pool.getConnection()
    await connection.query('SELECT 1')
    connection.release()
    return true
  } catch {
    return false
  }
}
