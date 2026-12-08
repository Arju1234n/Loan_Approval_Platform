import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function Modal({ open, title, description, onClose, maxWidth = 520, children, footer }) {
  useEffect(() => {
    if (!open) return undefined
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="cw-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cw-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.()
      }}
    >
      <div className="cw-modal" style={{ maxWidth }}>
        <div className="cw-row-between" style={{ alignItems: 'flex-start', gap: 12 }}>
          <div>
            <h2 id="cw-modal-title" style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--cw-heading)' }}>
              {title}
            </h2>
            {description && <p className="cw-page-sub" style={{ marginTop: 4 }}>{description}</p>}
          </div>
          {onClose && (
            <button type="button" className="cw-btn cw-btn-ghost cw-btn-sm" aria-label="Close modal" onClick={onClose}>
              <X size={16} />
            </button>
          )}
        </div>
        {children && <div style={{ marginTop: 16 }}>{children}</div>}
        {footer && <div style={{ marginTop: 22, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>{footer}</div>}
      </div>
    </div>
  )
}
