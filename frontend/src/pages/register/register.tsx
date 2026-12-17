import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { signUp, useSession } from '@/lib/auth-client.ts'
import '@/components/ui/auth-page.css'

const Register = () => {
  const navigate = useNavigate()
  const { data: session, isPending } = useSession()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!isPending && session?.user) {
    return <Navigate to="/account" replace />
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).')
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setIsSubmitting(true)

    try {
      const result = await signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        callbackURL: `${window.location.origin}/account`,
      })

      if (result.error) {
        setError(result.error.message || 'Unable to create account.')
        setIsSubmitting(false)
        return
      }

      navigate('/account', { replace: true })
    } catch {
      setError('Unable to reach authentication server. Please try again.')
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-label="Create Account">
        <div className="auth-eyebrow">
          <span className="auth-eyebrow-bar" />
          <span className="auth-eyebrow-text">LUMIERE ACCOUNT</span>
        </div>

        <h1 className="auth-title">Create Your Account</h1>
        <p className="auth-subtitle">
          Register for faster service bookings, warranty tracking, and order support.
        </p>

        {error && <div className="auth-alert auth-alert-error">{error}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="register-name" className="auth-label">
              Full Name
            </label>
            <input
              id="register-name"
              type="text"
              className="auth-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Mehta"
              autoComplete="name"
              minLength={2}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="register-email" className="auth-label">
              Email Address
            </label>
            <input
              id="register-email"
              type="email"
              className="auth-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="register-password" className="auth-label">
              Password
            </label>
            <input
              id="register-password"
              type="password"
              className="auth-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="register-confirm" className="auth-label">
              Confirm Password
            </label>
            <input
              id="register-confirm"
              type="password"
              className="auth-input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          <button type="submit" className="auth-submit-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="auth-footer-note">
          Already have an account?{' '}
          <Link to="/login" className="auth-footer-link">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  )
}

export default Register
