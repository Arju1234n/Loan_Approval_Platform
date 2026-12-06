import { AlertCircle, RefreshCw } from 'lucide-react'

export default function ErrorState({ title = 'Unable to load section', message, onRetry }) {
  return (
    <div className="cw-card" role="alert">
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <AlertCircle size={20} style={{ color: 'var(--cw-danger)', flexShrink: 0, marginTop: 2 }} />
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
