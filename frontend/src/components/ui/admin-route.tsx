import type { ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { isAdminUser, useSession } from '@/lib/auth-client.ts'

interface AdminRouteProps {
  children: ReactNode
}

const AdminRoute = ({ children }: AdminRouteProps) => {
  const { data: session, isPending } = useSession()
  const location = useLocation()

  if (isPending) {
    return (
      <main
        style={{
          minHeight: '70vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: '96px',
          fontFamily: 'var(--font-body)',
          color: '#555555',
        }}
      >
        Checking admin access...
      </main>
    )
  }

  if (!session?.user) {
    const redirectTarget = encodeURIComponent(`${location.pathname}${location.search}`)
    return <Navigate to={`/login?redirect=${redirectTarget}`} replace />
  }

  if (!isAdminUser(session.user)) {
    return (
      <main
        style={{
          minHeight: '70vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          padding: '120px 20px 64px',
          textAlign: 'center',
        }}
      >
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', color: '#111111' }}>
          Access Denied
        </h1>
        <p style={{ fontFamily: 'var(--font-body)', color: '#555555', maxWidth: '420px' }}>
          You need administrator privileges to view and manage products.
        </p>
        <Link
          to="/account"
          style={{
            backgroundColor: 'var(--brand-color)',
            color: '#ffffff',
            padding: '12px 24px',
            borderRadius: '8px',
            textDecoration: 'none',
            fontFamily: 'var(--font-heading)',
            fontWeight: 700,
            fontSize: '0.9rem',
          }}
        >
          Go to My Account
        </Link>
      </main>
    )
  }

  return <>{children}</>
}

export default AdminRoute
