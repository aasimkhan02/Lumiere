import { getMigrations } from 'better-auth/db/migration'
import mysql, { type RowDataPacket } from 'mysql2/promise'
import { ADMIN_ROLE, DESIGNATED_ADMIN, USER_ROLE } from '../config/admin.js'
import { auth } from '../config/auth.js'
import { authPool, pool } from '../config/db.js'
import { env } from '../config/env.js'
import { ensureProductsTableAndSeed } from './products.js'

interface ExistingUserRow extends RowDataPacket {
  id: string
  name: string
  email: string
  role: string | null
  banned: number | boolean | null
}

const ensureRoleColumnDefault = async () => {
  await pool.query(
    `ALTER TABLE \`user\` MODIFY COLUMN \`role\` VARCHAR(64) NOT NULL DEFAULT '${USER_ROLE}';`
  )
  await pool.query(
    `UPDATE \`user\` SET \`role\` = '${USER_ROLE}' WHERE \`role\` IS NULL OR \`role\` = '';`
  )
}

const ensureDesignatedAdmin = async () => {
  if (!DESIGNATED_ADMIN.email) {
    console.log('No ADMIN_EMAIL configured; skipping designated admin sync.')
    return
  }

  const [rows] = await pool.query<ExistingUserRow[]>(
    'SELECT id, name, email, role, banned FROM `user` WHERE LOWER(email) = LOWER(?) LIMIT 1',
    [DESIGNATED_ADMIN.email]
  )

  const existing = rows[0]

  if (existing) {
    await pool.query(
      'UPDATE `user` SET `name` = ?, `role` = ?, `banned` = 0, `banReason` = NULL, `banExpires` = NULL WHERE `id` = ?',
      [DESIGNATED_ADMIN.name, ADMIN_ROLE, existing.id]
    )
    console.log(
      `Designated admin ensured: ${DESIGNATED_ADMIN.name} <${DESIGNATED_ADMIN.email}> (role: ${ADMIN_ROLE}).`
    )
    return
  }

  if (env.admin.password) {
    if (env.admin.password.length < 8) {
      throw new Error('ADMIN_PASSWORD must be at least 8 characters long.')
    }

    const created = await auth.api.signUpEmail({
      body: {
        name: DESIGNATED_ADMIN.name,
        email: DESIGNATED_ADMIN.email,
        password: env.admin.password,
      },
    })

    await pool.query(
      'UPDATE `user` SET `role` = ?, `emailVerified` = 1, `banned` = 0, `banReason` = NULL, `banExpires` = NULL WHERE `id` = ?',
      [ADMIN_ROLE, created.user.id]
    )

    console.log(
      `Designated admin created and promoted: ${DESIGNATED_ADMIN.name} <${DESIGNATED_ADMIN.email}> (role: ${ADMIN_ROLE}).`
    )
    return
  }

  console.log(
    `Designated admin defined: ${DESIGNATED_ADMIN.name} <${DESIGNATED_ADMIN.email}> (role: ${ADMIN_ROLE}). ` +
      'Account does not exist yet — register this email and re-run "npm run db:init" (or set ADMIN_PASSWORD temporarily in .env and re-run "npm run db:init") to grant admin access.'
  )
}

const initDatabase = async () => {
  const sslConfig = env.db.ssl
    ? {
        ssl: {
          minVersion: 'TLSv1.2' as const,
          rejectUnauthorized: true,
        },
      }
    : {}

  const connection = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    ...sslConfig,
  })

  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${env.db.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
    )
    console.log(`Database "${env.db.database}" ensured.`)
  } catch (error) {
    console.warn(
      `Could not run CREATE DATABASE for "${env.db.database}" (assuming it already exists on host):`,
      error instanceof Error ? error.message : error
    )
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

  await ensureRoleColumnDefault()
  await ensureDesignatedAdmin()
  await ensureProductsTableAndSeed()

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
