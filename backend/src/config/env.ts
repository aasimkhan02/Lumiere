import dotenv from 'dotenv'

dotenv.config()

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  trustProxy: process.env.TRUST_PROXY === 'true',
  betterAuth: {
    secret: process.env.BETTER_AUTH_SECRET || '',
    url: process.env.BETTER_AUTH_URL || 'http://localhost:5000',
  },
  admin: {
    name: (process.env.ADMIN_NAME || 'Aasim Khan').trim(),
    email: (process.env.ADMIN_EMAIL || 'aasimkroc@gmail.com').trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || '',
  },
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME || 'lumiere_db',
    ssl: process.env.DB_SSL === 'true',
  },
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || 'Lumiere Power <no-reply@lumierepower.com>',
  },
}
