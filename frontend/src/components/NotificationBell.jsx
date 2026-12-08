import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, ArrowRight } from 'lucide-react'
import { ENDPOINTS } from '../shared/contracts'
import { formatDateTime } from '../shared/utils'
import api from '../services/api'

export default function NotificationBell() {
  const [unreadCount, setUnreadCount] = useState(0)
  const [items, setItems] = useState([])
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)

  useEffect(() => {
    let active = true
    api.get(ENDPOINTS.CUSTOMERS.NOTIFICATIONS)
      .then(({ data }) => {
        if (!active) return
        setUnreadCount(data.unreadCount || 0)
        setItems((data.data || []).slice(0, 4))
      })
      .catch(() => {})
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!open) return undefined
    const handleClickOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  return (
    <div ref={wrapRef} style={{ position: 'relative' }}>
      <button
        type="button"
        className="cw-btn cw-btn-secondary cw-btn-sm"
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((o) => !o)}
        style={{ position: 'relative', padding: '7px 10px' }}
      >
        <Bell size={16} />
        {unreadCount > 0 && (
          <span
            style={{
              minWidth: 18,
              height: 18,
              padding: '0 5px',
              borderRadius: 999,
              background: 'var(--cw-primary)',
              color: '#fff',
              fontSize: '0.68rem',
              fontWeight: 700,
              display: 'grid',
              placeItems: 'center',
            }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="cw-popover" role="menu">
          <div className="cw-row-between" style={{ padding: '6px 10px 10px', borderBottom: '1px solid var(--cw-border-subtle)' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--cw-heading)' }}>
              Recent Notifications
            </span>
            <span className="cw-badge cw-badge-info">{unreadCount} unread</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 6 }}>
            {items.length === 0 ? (
              <p className="cw-field-hint" style={{ padding: '14px 10px', textAlign: 'center' }}>
                No notifications yet.
              </p>
            ) : items.map((n) => (
              <Link
                key={n._id}
                to="/notifications"
                onClick={() => setOpen(false)}
                style={{
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: n.read ? 'transparent' : 'var(--cw-primary-soft)',
                  display: 'block',
                }}
              >
                <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--cw-heading)' }}>{n.title}</p>
                <p className="cw-field-hint" style={{ marginTop: 2 }}>{formatDateTime(n.createdAt)}</p>
              </Link>
            ))}
          </div>

          <Link
            to="/notifications"
            onClick={() => setOpen(false)}
            className="cw-btn cw-btn-ghost cw-btn-sm cw-btn-block"
            style={{ marginTop: 6, borderTop: '1px solid var(--cw-border-subtle)', paddingTop: 10 }}
          >
            View All Notifications <ArrowRight size={13} />
          </Link>
        </div>
      )}
    </div>
  )
}
