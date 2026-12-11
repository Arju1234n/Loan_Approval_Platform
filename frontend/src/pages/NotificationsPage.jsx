import { useState } from 'react'
import { Bell, CheckCheck, Info } from 'lucide-react'
import toast from 'react-hot-toast'
import { formatDateTime } from '../shared/utils'
import { ENDPOINTS } from '../shared/contracts'
import api from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { TableSkeleton } from '../components/Skeleton'
import { Card } from '../components/Card'
import Button from '../components/Button'

export default function NotificationsPage() {
  const [filter, setFilter] = useState('all')
  const { data: items, loading, error, reload } = useAsyncData(async () => {
    const res = await api.get(ENDPOINTS.CUSTOMERS.NOTIFICATIONS)
    return res.data?.data || []
  }, [])

  const markOneRead = async (id) => {
    try {
      await api.patch(ENDPOINTS.NOTIFICATIONS.READ_ONE.replace(':id', id))
      reload()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const markAllRead = async () => {
    try {
      await api.patch(ENDPOINTS.NOTIFICATIONS.READ_ALL)
      toast.success('All notifications marked as read')
      reload()
    } catch (err) {
      toast.error(err.message)
    }
  }

  if (loading) return <TableSkeleton rows={5} />
  if (error) return <ErrorState title="Unable to load notifications" message={error} onRetry={reload} />

  const visible = (items || []).filter((n) => (filter === 'unread' ? !n.read : true))
  const unreadTotal = (items || []).filter((n) => !n.read).length
  const hasUnread = unreadTotal > 0

  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <p className="cw-page-eyebrow">Updates</p>
          <h1 className="cw-page-title">Notifications</h1>
          <p className="cw-page-sub">Status updates, information requests and underwriting decisions on your loan files.</p>
        </div>
        {hasUnread && (
          <Button variant="secondary" onClick={markAllRead}>
            <CheckCheck size={16} /> Mark All Read
          </Button>
        )}
      </div>

      <div className="cw-tabs" role="tablist" aria-label="Notification filter">
        <button type="button" role="tab" aria-selected={filter === 'all'} className={`cw-tab${filter === 'all' ? ' active' : ''}`} onClick={() => setFilter('all')}>
          All ({items?.length || 0})
        </button>
        <button type="button" role="tab" aria-selected={filter === 'unread'} className={`cw-tab${filter === 'unread' ? ' active' : ''}`} onClick={() => setFilter('unread')}>
          Unread ({unreadTotal})
        </button>
      </div>

      {visible.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications to display" description="You will be alerted here when underwriting updates occur." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {visible.map((n) => (
            <Card
              key={n._id}
              compact
              className="cw-row-between"
              style={{
                borderLeft: n.read ? '1px solid var(--cw-border)' : '4px solid var(--cw-primary)',
                background: n.read ? 'var(--cw-surface)' : '#F8FAFF',
              }}
            >
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <span className={`cw-kpi-icon ${n.read ? 'cw-kpi-icon-navy' : 'cw-kpi-icon-blue'}`} aria-hidden="true">
                  <Info size={16} />
                </span>
                <div>
                  <div className="cw-row-center" style={{ gap: 8 }}>
                    {!n.read && <span className="cw-badge cw-badge-info">New</span>}
                    <p style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--cw-heading)' }}>{n.title}</p>
                  </div>
                  <p style={{ marginTop: 4, fontSize: '0.86rem', color: 'var(--cw-slate)' }}>{n.message}</p>
                  <p className="cw-field-hint" style={{ marginTop: 6 }}>{formatDateTime(n.createdAt)}</p>
                </div>
              </div>
              {!n.read && (
                <Button variant="secondary" size="sm" onClick={() => markOneRead(n._id)}>
                  Mark read
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
