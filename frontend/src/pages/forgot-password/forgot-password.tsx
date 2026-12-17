import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { requestPasswordReset } from '@/lib/auth-client.ts'
import '@/components/ui/auth-page.css'

const ForgotPassword = () => {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setIsSubmitting(true)

    try {
      const result = await requestPasswordReset({
        email: email.trim(),
        redirectTo: `${window.location.origin}/reset-password`,
      })

      if (result.error) {
        setError(result.error.message || 'Unable to process password reset request.')
        setIsSubmitting(false)
        return
      }

      setSuccess(
        'If an account exists for this email address, a password reset link has been sent (check server logs in development).'
      )
      setEmail('')
    } catch {
      setError('Unable to reach authentication server. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-label="Forgot Password">
        <div className="auth-eyebrow">
          <span className="auth-eyebrow-bar" />
          <span className="auth-eyebrow-text">PASSWORD RECOVERY</span>
        </div>

        <h1 className="auth-title">Reset Your Password</h1>
        <p className="auth-subtitle">
          Enter the email registered with your Lumiere account to receive a reset link.
        </p>

        {error && <div className="auth-alert auth-alert-error">{error}</div>}
        {success && <div className="auth-alert auth-alert-success">{success}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="forgot-email" className="auth-label">
              Email Address
            </label>
            <input
              id="forgot-email"
              type="email"
              className="auth-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </div>

          <button type="submit" className="auth-submit-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Sending link...' : 'Send Reset Link'}
          </button>
        </form>

        <p className="auth-footer-note">
          Remembered your password?{' '}
          <Link to="/login" className="auth-footer-link">
            Back to Sign In
          </Link>
        </p>
      </section>
    </main>
  )
}

export default ForgotPassword
