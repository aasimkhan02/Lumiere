import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  API_BASE_URL,
  isAdminUser,
  sendVerificationEmail,
  signOut,
  useSession,
} from '@/lib/auth-client.ts'
import '@/components/ui/auth-page.css'
import './account.css'

interface AccountApiResponse {
  success: boolean
  user?: {
    id: string
    name: string
    email: string
    emailVerified: boolean
  }
  session?: {
    id: string
    expiresAt: string
  }
}

const Account = () => {
  const navigate = useNavigate()
  const { data: session, refetch } = useSession()

  const [draftName, setDraftName] = useState<string | null>(null)
  const [serverSessionExpiry, setServerSessionExpiry] = useState<string>('')
  const [profileMessage, setProfileMessage] = useState('')
  const [profileError, setProfileError] = useState('')
  const [verifyMessage, setVerifyMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [isSendingVerify, setIsSendingVerify] = useState(false)

  const name = draftName ?? session?.user?.name ?? ''

  useEffect(() => {
    let active = true

    const fetchProtectedAccount = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/account/me`, {
          credentials: 'include',
        })
        if (!res.ok) return
        const payload = (await res.json()) as AccountApiResponse
        if (active && payload.session?.expiresAt) {
          setServerSessionExpiry(new Date(payload.session.expiresAt).toLocaleString())
        }
      } catch {
        return
      }
    }

    fetchProtectedAccount()
    return () => {
      active = false
    }
  }, [])

  const handleProfileSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setProfileError('')
    setProfileMessage('')

    if (name.trim().length < 2) {
      setProfileError('Name must be at least 2 characters.')
      return
    }

    setIsSaving(true)

    try {
      const res = await fetch(`${API_BASE_URL}/api/account/profile`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ name: name.trim() }),
      })

      const data = (await res.json()) as { success?: boolean; message?: string }

      if (!res.ok || !data.success) {
        setProfileError(data.message || 'Unable to update profile.')
        setIsSaving(false)
        return
      }

      await refetch()
      setDraftName(null)
      setProfileMessage('Profile updated successfully.')
    } catch {
      setProfileError('Network error while saving profile.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleSendVerification = async () => {
    if (!session?.user?.email) return
    setVerifyMessage('')
    setIsSendingVerify(true)

    try {
      const result = await sendVerificationEmail({
        email: session.user.email,
        callbackURL: `${window.location.origin}/account`,
      })

      if (result.error) {
        setVerifyMessage(result.error.message || 'Could not send verification link.')
      } else {
        setVerifyMessage('Verification link sent (check backend terminal in development).')
      }
    } catch {
      setVerifyMessage('Failed to request verification email.')
    } finally {
      setIsSendingVerify(false)
    }
  }

  const handleLogout = async () => {
    await signOut()
    navigate('/', { replace: true })
  }

  if (!session?.user) {
    return null
  }

  return (
    <main className="account-page">
      <div className="account-container">
        <header className="account-header">
          <div>
            <div className="account-eyebrow">
              <span className="account-eyebrow-bar" />
              <span className="account-eyebrow-text">PROTECTED ACCOUNT</span>
            </div>
            <h1 className="account-title">Welcome, {session.user.name}</h1>
          </div>

          <button type="button" className="account-logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </header>

        <div className="account-grid">
          <section className="account-card" aria-label="Account Details">
            <h2 className="account-card-title">Account Overview</h2>

            <div className="account-detail-list">
              <div className="account-detail-row">
                <span className="account-detail-label">Email Address</span>
                <span className="account-detail-value">{session.user.email}</span>
              </div>

              <div className="account-detail-row">
                <span className="account-detail-label">Email Verification</span>
                <div className="account-status-row">
                  <span
                    className={`account-badge ${
                      session.user.emailVerified ? 'verified' : 'unverified'
                    }`}
                  >
                    {session.user.emailVerified ? 'Verified' : 'Unverified'}
                  </span>

                  {!session.user.emailVerified && (
                    <button
                      type="button"
                      className="account-verify-btn"
                      onClick={handleSendVerification}
                      disabled={isSendingVerify}
                    >
                      {isSendingVerify ? 'Sending...' : 'Send Verification Link'}
                    </button>
                  )}
                </div>
                {verifyMessage && (
                  <p className="auth-alert auth-alert-success" style={{ marginTop: '8px', marginBottom: 0 }}>
                    {verifyMessage}
                  </p>
                )}
              </div>

              <div className="account-detail-row">
                <span className="account-detail-label">Session Expires</span>
                <span className="account-detail-value">
                  {serverSessionExpiry ||
                    new Date(session.session.expiresAt).toLocaleString()}
                </span>
              </div>

              {isAdminUser(session.user) && (
                <div className="account-detail-row">
                  <span className="account-detail-label">Administrator Access</span>
                  <div className="account-status-row">
                    <span className="account-badge verified">Admin</span>
                    <Link to="/admin" className="account-verify-btn" style={{ textDecoration: 'none' }}>
                      Open Admin Dashboard &rarr;
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className="account-card" aria-label="Edit Profile">
            <h2 className="account-card-title">Profile Settings</h2>

            {profileError && (
              <div className="auth-alert auth-alert-error" style={{ marginBottom: 0 }}>
                {profileError}
              </div>
            )}
            {profileMessage && (
              <div className="auth-alert auth-alert-success" style={{ marginBottom: 0 }}>
                {profileMessage}
              </div>
            )}

            <form className="auth-form" onSubmit={handleProfileSubmit}>
              <div className="auth-field">
                <label htmlFor="account-name" className="auth-label">
                  Display Name
                </label>
                <input
                  id="account-name"
                  type="text"
                  className="auth-input"
                  value={name}
                  onChange={(e) => setDraftName(e.target.value)}
                  minLength={2}
                  maxLength={80}
                  required
                />
              </div>

              <button type="submit" className="auth-submit-btn" disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          </section>
        </div>
      </div>
    </main>
  )
}

export default Account
