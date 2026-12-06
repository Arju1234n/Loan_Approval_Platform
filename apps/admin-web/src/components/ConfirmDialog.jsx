export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm Action',
  confirmVariant = 'primary',
  disabled = false,
  onConfirm,
  onCancel,
  children,
}) {
  if (!open) return null

  const btnCls =
    confirmVariant === 'danger' ? 'cw-btn cw-btn-danger'
      : confirmVariant === 'success' ? 'cw-btn cw-btn-success'
      : 'cw-btn cw-btn-primary'

  return (
    <div className="cw-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-dialog-title">
      <div className="cw-modal">
        <h2 id="confirm-dialog-title" style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--cw-heading)' }}>{title}</h2>
        {description && <p className="cw-page-sub" style={{ marginTop: 6 }}>{description}</p>}
        {children && <div style={{ marginTop: 14 }}>{children}</div>}
        <div style={{ marginTop: 22, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" className="cw-btn cw-btn-secondary" onClick={onCancel}>Cancel</button>
          <button type="button" className={btnCls} disabled={disabled} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
