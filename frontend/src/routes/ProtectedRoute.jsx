import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import PageLoader from '../components/PageLoader'

export default function ProtectedRoute({ children, adminOnly = false, userOnly = false }) {
  const { user, loading } = useAuth()
  if (loading) return <PageLoader />
  if (!user) return <Navigate to={adminOnly ? '/admin/login' : '/login'} replace />
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />
  if (userOnly && user.role === 'admin') return <Navigate to="/admin" replace />
  return children
}
