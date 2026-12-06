import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { ENDPOINTS } from '@creditwise/api-contracts'
import api from '../services/api'

export default function NotificationBell() {
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    let active = true
    api.get(ENDPOINTS.CUSTOMERS.NOTIFICATIONS)
      .then(({ data }) => {
        if (active) setUnreadCount(data.unreadCount || 0)
      })
      .catch(() => {})
    return () => { active = false }
  }, [])

  return (
    <Link
      to="/notifications"
      className="cw-btn cw-btn-ghost cw-btn-sm"
      aria-label={`Notifications (${unreadCount} unread)`}
      style={{ position: 'relative' }}
    >
      <Bell size={18} />
      {unreadCount > 0 && (
        <span
          style={{
            position: 'absolute',
            top: 2,
            right: 2,
            minWidth: 16,
            height: 16,
            padding: '0 4px',
            borderRadius: 999,
            background: 'var(--cw-primary)',
            color: '#fff',
            fontSize: '0.65rem',
            fontWeight: 700,
            display: 'grid',
            placeItems: 'center',
          }}
        >
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}
    </Link>
  )
}
