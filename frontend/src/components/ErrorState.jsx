import { AlertCircle, RefreshCw } from 'lucide-react'

export default function ErrorState({ title = 'Unable to load section', message, onRetry }) {
  return (
    <div className="cw-card" role="alert" style={{ borderColor: 'var(--cw-danger-border)', background: 'var(--cw-surface)' }}>
      <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
        <span className="cw-kpi-icon cw-kpi-icon-danger" aria-hidden="true">
          <AlertCircle size={18} />
        </span>
        <div>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>{title}</h2>
          <p className="cw-page-sub" style={{ marginTop: 4 }}>{message || 'Please try again shortly.'}</p>
          {onRetry && (
            <button type="button" className="cw-btn cw-btn-secondary cw-btn-sm" style={{ marginTop: 12 }} onClick={onRetry}>
              <RefreshCw size={14} /> Retry
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
