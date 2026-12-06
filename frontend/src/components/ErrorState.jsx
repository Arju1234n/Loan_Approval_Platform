import { AlertTriangle, RefreshCw } from 'lucide-react'

export default function ErrorState({
  title = 'Unable to load data',
  message = 'Something went wrong while communicating with the server.',
  onRetry = null,
}) {
  return (
    <div className="cw-state-box" role="alert">
      <div className="cw-state-icon error">
        <AlertTriangle size={26} />
      </div>
      <p className="cw-state-title">{title}</p>
      <p className="cw-state-desc">{message}</p>
      {onRetry && (
        <button type="button" className="cw-btn cw-btn-secondary" onClick={onRetry}>
          <RefreshCw size={15} />
          Retry
        </button>
      )}
    </div>
  )
}
