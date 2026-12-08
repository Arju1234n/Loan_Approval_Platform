import { Link } from 'react-router-dom'

export default function EmptyState({ icon: Icon, title, description, actionLabel, actionTo, onAction }) {
  return (
    <div className="cw-card" style={{ textAlign: 'center', padding: '44px 24px' }}>
      {Icon && (
        <div
          style={{
            display: 'inline-grid',
            placeItems: 'center',
            width: 50,
            height: 50,
            borderRadius: 12,
            background: 'var(--cw-primary-soft)',
            border: '1px solid var(--cw-primary-border)',
            color: 'var(--cw-primary)',
            marginBottom: 14,
          }}
        >
          <Icon size={22} />
        </div>
      )}
      <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--cw-heading)' }}>{title}</h2>
      {description && (
        <p className="cw-page-sub" style={{ maxWidth: 440, margin: '8px auto 0' }}>
          {description}
        </p>
      )}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="cw-btn cw-btn-primary" style={{ marginTop: 18 }}>
          {actionLabel}
        </Link>
      )}
      {actionLabel && !actionTo && onAction && (
        <button type="button" onClick={onAction} className="cw-btn cw-btn-secondary" style={{ marginTop: 18 }}>
          {actionLabel}
        </button>
      )}
    </div>
  )
}
