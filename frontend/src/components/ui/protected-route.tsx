import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useSession } from '@/lib/auth-client.ts'

interface ProtectedRouteProps {
  children: ReactNode
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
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
        Checking your session...
      </main>
    )
  }

  if (!session?.user) {
    const redirectTarget = encodeURIComponent(`${location.pathname}${location.search}`)
    return <Navigate to={`/login?redirect=${redirectTarget}`} replace />
  }

  return <>{children}</>
}

export default ProtectedRoute
