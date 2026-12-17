import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { resetPassword } from '@/lib/auth-client.ts'
import '@/components/ui/auth-page.css'

const ResetPassword = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''
  const urlError = searchParams.get('error') || ''

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState(
    urlError ? 'This password reset link is invalid or has expired.' : ''
  )
  const [success, setSuccess] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!token) {
      setError('Missing reset token. Please request a new password reset link.')
      return
    }

    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setIsSubmitting(true)

    try {
      const result = await resetPassword({
        newPassword,
        token,
      })

      if (result.error) {
        setError(result.error.message || 'Invalid or expired password reset token.')
        setIsSubmitting(false)
        return
      }

      setSuccess('Your password has been updated. Redirecting to sign in...')
      setTimeout(() => {
        navigate('/login', { replace: true })
      }, 1500)
    } catch {
      setError('Unable to reach authentication server. Please try again.')
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-label="Reset Password">
        <div className="auth-eyebrow">
          <span className="auth-eyebrow-bar" />
          <span className="auth-eyebrow-text">PASSWORD RECOVERY</span>
        </div>

        <h1 className="auth-title">Choose a New Password</h1>
        <p className="auth-subtitle">
          Create a strong new password of at least 8 characters for your account.
        </p>

        {error && <div className="auth-alert auth-alert-error">{error}</div>}
        {success && <div className="auth-alert auth-alert-success">{success}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="reset-password" className="auth-label">
              New Password
            </label>
            <input
              id="reset-password"
              type="password"
              className="auth-input"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="reset-confirm" className="auth-label">
              Confirm New Password
            </label>
            <input
              id="reset-confirm"
              type="password"
              className="auth-input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your new password"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={isSubmitting || Boolean(success)}
          >
            {isSubmitting ? 'Updating password...' : 'Update Password'}
          </button>
        </form>

        <p className="auth-footer-note">
          Need a fresh link?{' '}
          <Link to="/forgot-password" className="auth-footer-link">
            Request reset email
          </Link>
        </p>
      </section>
    </main>
  )
}

export default ResetPassword
