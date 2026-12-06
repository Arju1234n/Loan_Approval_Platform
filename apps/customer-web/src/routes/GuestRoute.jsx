import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import PageLoader from '../components/PageLoader'

export default function GuestRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <PageLoader />
  if (user && user.role === 'user') return <Navigate to="/dashboard" replace />
  return children
}
