import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, CheckCheck } from 'lucide-react'
import api from '../services/api'

export default function NotificationBell() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState([])
  const panelRef = useRef(null)

  useEffect(() => {
    let active = true
    api.get('/notifications/my')
      .then(({ data }) => {
        if (active) setItems(data?.data || [])
      })
      .catch(() => {})
    return () => { active = false }
  }, [])

  useEffect(() => {
    const onDocClick = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  const unreadCount = items.filter((n) => !n.read).length

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all')
    } catch {
      // Ignore if offline
    }
    setItems((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  const handleNotificationClick = async (notification) => {
    const id = notification._id || notification.id
    if (!notification.read && id) {
      api.patch(`/notifications/${id}/read`).catch(() => {})
      setItems((prev) => prev.map((n) => ((n._id || n.id) === id ? { ...n, read: true } : n)))
    }
    setOpen(false)
    if (notification.applicationId) {
      navigate(`/applications/${notification.applicationId}`)
    }
  }

  return (
    <div ref={panelRef} style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-label="Notifications"
        style={{
          position: 'relative',
          width: 38,
          height: 38,
          borderRadius: 'var(--radius)',
          background: 'var(--surface-2)',
          border: '1px solid var(--border)',
          color: 'var(--text)',
          display: 'grid',
          placeItems: 'center',
          cursor: 'pointer',
        }}
      >
        <Bell size={16} />
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute',
            top: -4,
            right: -4,
            minWidth: 17,
            height: 17,
            padding: '0 4px',
            borderRadius: 99,
            background: 'var(--brand)',
            color: '#fff',
            fontSize: 10,
            fontWeight: 700,
            display: 'grid',
            placeItems: 'center',
          }}>
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div style={{
          position: 'absolute',
          right: 0,
          top: 46,
          width: 320,
          maxWidth: 'calc(100vw - 32px)',
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border-hover)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-lg)',
          padding: 14,
          zIndex: 200,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--heading)' }}>Notifications</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  background: 'none', border: 'none', color: 'var(--brand-light)',
                  fontSize: '0.74rem', fontWeight: 600, cursor: 'pointer',
                }}
              >
                <CheckCheck size={13} /> Mark read
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', padding: '14px 4px', textAlign: 'center' }}>
              No notifications yet. Decision updates appear here.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 280, overflowY: 'auto' }}>
              {items.slice(0, 8).map((n) => (
                <button
                  key={n._id || n.id}
                  type="button"
                  onClick={() => handleNotificationClick(n)}
                  style={{
                    textAlign: 'left',
                    width: '100%',
                    cursor: 'pointer',
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-sm)',
                    background: n.read ? 'var(--surface-1)' : 'rgba(99,102,241,.1)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--heading)', marginBottom: 2 }}>
                    {n.title || 'Application Update'}
                  </p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                    {n.message}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
