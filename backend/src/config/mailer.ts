import nodemailer from 'nodemailer'
import { env } from './env.js'

interface EmailPayload {
  to: string
  subject: string
  text: string
  html: string
}

const isSmtpConfigured = Boolean(env.smtp.host && env.smtp.user && env.smtp.pass)

const transporter = isSmtpConfigured
  ? nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    })
  : null

export const sendEmail = async (payload: EmailPayload): Promise<void> => {
  if (env.nodeEnv !== 'production') {
    console.log(`[Email] To: ${payload.to} | Subject: ${payload.subject}`)
    console.log(`[Email Body] ${payload.text}`)
  }

  if (!transporter) {
    if (env.nodeEnv === 'production') {
      console.warn(`[Email] SMTP not configured; skipped sending "${payload.subject}"`)
    }
    return
  }

  await transporter.sendMail({
    from: env.smtp.from,
    to: payload.to,
    subject: payload.subject,
    text: payload.text,
    html: payload.html,
  })
}
