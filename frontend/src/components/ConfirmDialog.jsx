import { X } from 'lucide-react'

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary',
  loading = false,
  disabled = false,
  onConfirm,
  onCancel,
  children = null,
}) {
  if (!open) return null

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-dialog-title" onClick={onCancel}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 id="confirm-dialog-title">{title}</h3>
            {description && <p>{description}</p>}
          </div>
          <button type="button" className="modal-close" onClick={onCancel} aria-label="Close dialog">
            <X size={18} />
          </button>
        </div>

        {children}

        <div className="modal-actions">
          <button type="button" className="cw-btn cw-btn-secondary" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`cw-btn ${variant === 'danger' ? 'cw-btn-danger' : 'cw-btn-primary'}`}
            onClick={onConfirm}
            disabled={loading || disabled}
          >
            {loading ? <span className="btn-spinner" /> : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
