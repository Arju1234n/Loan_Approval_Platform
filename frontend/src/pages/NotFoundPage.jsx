import { Link } from 'react-router-dom'
import Logo from '../components/Logo'

export default function NotFoundPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: 'var(--cw-bg)' }}>
      <div className="cw-card cw-card-lg" style={{ maxWidth: 460, textAlign: 'center', boxShadow: 'var(--cw-shadow-md)' }}>
        <div style={{ display: 'inline-flex', marginBottom: 16 }}>
          <Logo subtitle="Customer Portal" />
        </div>
        <div>
          <span className="cw-badge cw-badge-info cw-mono">HTTP 404</span>
        </div>
        <h1 className="cw-page-title" style={{ marginTop: 14 }}>Page not found</h1>
        <p className="cw-page-sub" style={{ marginTop: 8 }}>
          The requested customer portal page does not exist or has moved.
        </p>
        <div style={{ marginTop: 24, display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/" className="cw-btn cw-btn-secondary">Home</Link>
          <Link to="/dashboard" className="cw-btn cw-btn-primary">Dashboard</Link>
          <Link to="/support" className="cw-btn cw-btn-ghost">Help &amp; Support</Link>
        </div>
      </div>
    </div>
  )
}
