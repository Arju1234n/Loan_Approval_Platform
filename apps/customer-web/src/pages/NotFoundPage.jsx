import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: 'var(--cw-bg)' }}>
      <div className="cw-card" style={{ maxWidth: 460, textAlign: 'center' }}>
        <span className="cw-badge cw-badge-info cw-mono">HTTP 404</span>
        <h1 className="cw-page-title" style={{ marginTop: 12 }}>Page not found</h1>
        <p className="cw-page-sub" style={{ marginTop: 8 }}>
          The requested customer portal page does not exist or has moved.
        </p>
        <div style={{ marginTop: 22, display: 'flex', gap: 10, justifyContent: 'center' }}>
          <Link to="/" className="cw-btn cw-btn-secondary">Home</Link>
          <Link to="/dashboard" className="cw-btn cw-btn-primary">Dashboard</Link>
        </div>
      </div>
    </div>
  )
}
