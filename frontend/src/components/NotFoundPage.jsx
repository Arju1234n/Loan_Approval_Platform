import { Link } from 'react-router-dom'
import { Compass, ArrowLeft, Home } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

export default function NotFoundPage() {
  const { user } = useAuth()
  const homePath = user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/'

  return (
    <div style={{
      minHeight: '100vh',
      display: 'grid',
      placeItems: 'center',
      padding: 24,
    }}>
      <div className="cw-state-box" style={{ maxWidth: 480, width: '100%' }}>
        <div className="cw-state-icon">
          <Compass size={28} />
        </div>
        <p className="badge badge-gray">404 · Not Found</p>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--heading)', marginTop: 6 }}>
          Page not found
        </h1>
        <p className="cw-state-desc">
          The page you requested does not exist or may have been moved.
        </p>
        <div style={{ display: 'flex', gap: 10, marginTop: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link to={homePath} className="cw-btn cw-btn-primary">
            <Home size={15} />
            Go to {user ? 'Dashboard' : 'Home'}
          </Link>
          <button type="button" className="cw-btn cw-btn-secondary" onClick={() => window.history.back()}>
            <ArrowLeft size={15} />
            Go Back
          </button>
        </div>
      </div>
    </div>
  )
}
