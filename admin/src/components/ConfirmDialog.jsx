import Modal from './Modal'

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
  const btnCls =
    confirmVariant === 'danger' ? 'cw-btn cw-btn-danger'
      : confirmVariant === 'success' ? 'cw-btn cw-btn-success'
      : 'cw-btn cw-btn-primary'

  return (
    <Modal
      open={open}
      title={title}
      description={description}
      onClose={onCancel}
      footer={(
        <>
          <button type="button" className="cw-btn cw-btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className={btnCls} disabled={disabled} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </>
      )}
    >
      {children}
    </Modal>
  )
}
