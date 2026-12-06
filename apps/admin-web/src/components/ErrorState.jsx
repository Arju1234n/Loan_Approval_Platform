import { AlertTriangle, RefreshCw } from 'lucide-react'

export default function ErrorState({ title = 'Operation error', message, onRetry }) {
  return (
    <div className="cw-card" role="alert" style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
      <AlertTriangle size={20} style={{ color: 'var(--cw-danger)', flexShrink: 0, marginTop: 2 }} />
      <div>
        <h2 style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--cw-heading)' }}>{title}</h2>
        <p className="cw-page-sub">{message || 'Unable to reach operations API.'}</p>
        {onRetry && (
          <button type="button" className="cw-btn cw-btn-secondary cw-btn-sm" style={{ marginTop: 10 }} onClick={onRetry}>
            <RefreshCw size={14} /> Retry
          </button>
        )}
      </div>
    </div>
  )
}
