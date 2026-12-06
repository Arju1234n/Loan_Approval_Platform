import { Link } from 'react-router-dom'

export default function EmptyState({ icon: Icon, title, description, actionLabel, actionTo }) {
  return (
    <div className="cw-card" style={{ textAlign: 'center', padding: '40px 24px' }}>
      {Icon && (
        <div style={{ display: 'inline-grid', placeItems: 'center', width: 48, height: 48, borderRadius: 12, background: 'var(--cw-primary-soft)', color: 'var(--cw-primary)', marginBottom: 14 }}>
          <Icon size={22} />
        </div>
      )}
      <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--cw-heading)' }}>{title}</h2>
      {description && <p className="cw-page-sub" style={{ maxWidth: 420, margin: '8px auto 0' }}>{description}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="cw-btn cw-btn-primary" style={{ marginTop: 18 }}>
          {actionLabel}
        </Link>
      )}
    </div>
  )
}
