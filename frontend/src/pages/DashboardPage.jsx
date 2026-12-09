import { Link } from 'react-router-dom'
import {
  FilePlus, Clock, CheckCircle2, XCircle, Layers,
  ArrowRight, Bell, FileUp, Activity, ChevronRight,
} from 'lucide-react'
import { formatINR, formatDate, formatDateTime } from '../shared/utils'
import { ENDPOINTS } from '../shared/contracts'
import api from '../services/api'
import { useAuth } from '../hooks/useAuth'
import { useAsyncData } from '../hooks/useAsyncData'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { CardSkeleton, TableSkeleton } from '../components/Skeleton'
import { Card, CardHeader, StatCard } from '../components/Card'
import Timeline from '../components/Timeline'

export default function DashboardPage() {
  const { user } = useAuth()
  const { data, loading, error, reload } = useAsyncData(async () => {
    const [dashRes, notifRes] = await Promise.all([
      api.get(ENDPOINTS.CUSTOMERS.DASHBOARD),
      api.get(ENDPOINTS.CUSTOMERS.NOTIFICATIONS).catch(() => ({ data: { data: [] } })),
    ])
    return {
      ...dashRes.data?.data,
      notifications: notifRes?.data?.data || [],
    }
  }, [])

  if (loading) {
    return (
      <div className="cw-stack">
        <CardSkeleton count={4} />
        <TableSkeleton rows={4} />
      </div>
    )
  }

  if (error) {
    return <ErrorState title="Could not load dashboard" message={error} onRetry={reload} />
  }

  const stats = data?.stats || { total: 0, pending: 0, approved: 0, rejected: 0 }
  const recentActivity = data?.recentActivity || []
  const statusTimeline = data?.statusTimeline || []
  const unreadNotifications = data?.unreadNotifications || 0
  const recentNotifications = (data?.notifications || []).slice(0, 3)
  const latestApp = recentActivity[0] || null
  const recentPrincipalSum = recentActivity.reduce((acc, item) => acc + Number(item.loanAmount || 0), 0)

  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <p className="cw-page-eyebrow">Customer Banking Overview</p>
          <h1 className="cw-page-title">Welcome back, {user?.name?.split(' ')[0] || 'Applicant'}</h1>
          <p className="cw-page-sub">Overview of your CreditWise loan applications and live underwriting milestones.</p>
        </div>
        <div className="cw-row-center">
          {unreadNotifications > 0 && (
            <Link to="/notifications" className="cw-btn cw-btn-secondary">
              <Bell size={16} /> {unreadNotifications} Unread
            </Link>
          )}
          <Link to="/apply" className="cw-btn cw-btn-primary">
            <FilePlus size={16} /> Apply for Loan
          </Link>
        </div>
      </div>

      {/* Portfolio & Affordability Snapshot (computed from real submissions) */}
      {latestApp && (
        <div className="cw-card cw-card-compact" style={{ background: 'var(--cw-surface)' }}>
          <div className="cw-kv-grid cw-kv-grid-3">
            <div className="cw-kv-item">
              <span className="cw-kv-label">Latest Request</span>
              <span className="cw-kv-value" style={{ fontSize: '0.96rem' }}>
                {latestApp.loanPurpose} &middot; {formatINR(latestApp.loanAmount)}
              </span>
            </div>
            <div className="cw-kv-item">
              <span className="cw-kv-label">Recent Portfolio Volume</span>
              <span className="cw-kv-value" style={{ fontSize: '0.96rem' }}>
                {formatINR(recentPrincipalSum)}
              </span>
            </div>
            <div className="cw-kv-item">
              <span className="cw-kv-label">Latest Verified DTI</span>
              <span className="cw-kv-value" style={{ fontSize: '0.96rem' }}>
                {typeof latestApp.dtiRatio === 'number'
                  ? `${(latestApp.dtiRatio * 100).toFixed(1)}% (${latestApp.dtiRatio <= 0.35 ? 'Within ≤35% Target' : 'Above 35% Target'})`
                  : 'Pending Server Score'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* KPI Strip */}
      <div className="cw-grid-4">
        <StatCard label="Total Applications" value={stats.total} meta="All lifetime requests" icon={Layers} tone="blue" />
        <StatCard label="Pending Review" value={stats.pending} meta="Active underwriting queue" icon={Clock} tone="warn" />
        <StatCard label="Approved" value={stats.approved} meta="Cleared by specialists" icon={CheckCircle2} tone="success" />
        <StatCard label="Rejected" value={stats.rejected} meta="Declined with written reason" icon={XCircle} tone="danger" />
      </div>

      {/* Quick Actions Strip */}
      <div className="cw-grid-3">
        <Link to="/apply" className="cw-card cw-card-compact cw-card-interactive cw-row-between">
          <div className="cw-row-center">
            <span className="cw-kpi-icon cw-kpi-icon-blue"><FilePlus size={17} /></span>
            <div>
              <p style={{ fontWeight: 600, color: 'var(--cw-heading)', fontSize: '0.9rem' }}>Start New Loan</p>
              <p className="cw-field-hint">4-step affordability wizard</p>
            </div>
          </div>
          <ArrowRight size={15} style={{ color: 'var(--cw-text-muted)' }} />
        </Link>

        <Link to="/documents" className="cw-card cw-card-compact cw-card-interactive cw-row-between">
          <div className="cw-row-center">
            <span className="cw-kpi-icon cw-kpi-icon-success"><FileUp size={17} /></span>
            <div>
              <p style={{ fontWeight: 600, color: 'var(--cw-heading)', fontSize: '0.9rem' }}>Submit Documents</p>
              <p className="cw-field-hint">Income &amp; collateral vault</p>
            </div>
          </div>
          <ArrowRight size={15} style={{ color: 'var(--cw-text-muted)' }} />
        </Link>

        <Link to="/status" className="cw-card cw-card-compact cw-card-interactive cw-row-between">
          <div className="cw-row-center">
            <span className="cw-kpi-icon cw-kpi-icon-warn"><Activity size={17} /></span>
            <div>
              <p style={{ fontWeight: 600, color: 'var(--cw-heading)', fontSize: '0.9rem' }}>Track Milestones</p>
              <p className="cw-field-hint">Live underwriting progress</p>
            </div>
          </div>
          <ArrowRight size={15} style={{ color: 'var(--cw-text-muted)' }} />
        </Link>
      </div>

      {recentActivity.length === 0 ? (
        <EmptyState
          icon={FilePlus}
          title="No loan applications submitted yet"
          description="Complete our guided 4-step loan application to submit your financial profile for underwriting review."
          actionLabel="Start New Application"
          actionTo="/apply"
        />
      ) : (
        <div className="cw-grid-2" style={{ alignItems: 'start' }}>
          <Card>
            <CardHeader
              title="Recent Application Activity"
              subtitle="Your latest submitted loan requests"
              action={
                <Link to="/history" style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--cw-primary)' }}>
                  View all &rarr;
                </Link>
              }
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recentActivity.map((app) => (
                <Link
                  key={app._id}
                  to={`/applications/${app._id}`}
                  className="cw-card-muted cw-card-interactive cw-row-between"
                  style={{ background: 'var(--cw-surface)' }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div className="cw-row-center" style={{ gap: 8, marginBottom: 4 }}>
                      <span className="cw-id-chip">#{String(app._id || '').slice(-8).toUpperCase()}</span>
                      <p style={{ fontWeight: 600, color: 'var(--cw-heading)', fontSize: '0.9rem' }}>
                        {app.loanPurpose} Loan &middot; <span className="cw-tabular">{formatINR(app.loanAmount)}</span>
                      </p>
                    </div>
                    <p className="cw-field-hint">
                      Submitted {formatDate(app.createdAt)} &middot; {app.loanTerm} months
                      {typeof app.dtiRatio === 'number' ? ` · DTI ${(app.dtiRatio * 100).toFixed(1)}%` : ''}
                    </p>
                  </div>
                  <div className="cw-row-center" style={{ gap: 8 }}>
                    <StatusBadge status={app.status} />
                    <ChevronRight size={15} style={{ color: 'var(--cw-text-muted)' }} />
                  </div>
                </Link>
              ))}
            </div>
          </Card>

          <div className="cw-stack" style={{ gap: 20 }}>
            <Card>
              <CardHeader
                title="Application Status Overview"
                subtitle="Current milestones across active requests"
                action={
                  <Link to="/status" style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--cw-primary)' }}>
                    Full tracker &rarr;
                  </Link>
                }
              />
              <Timeline
                items={statusTimeline.map((item) => ({
                  id: item.id,
                  title: `${item.loanPurpose} Loan`,
                  tag: `#${item.code}`,
                  description: `Requested ${formatINR(item.loanAmount)}`,
                  badge: <StatusBadge status={item.status} />,
                  timestamp: formatDate(item.updatedAt),
                }))}
                emptyMessage="No milestone updates yet."
              />
            </Card>

            <Card>
              <CardHeader
                title="Notification Preview"
                subtitle="Latest underwriting alerts"
                action={
                  <Link to="/notifications" style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--cw-primary)' }}>
                    All alerts &rarr;
                  </Link>
                }
              />
              {recentNotifications.length === 0 ? (
                <p className="cw-page-sub">You are caught up — no recent notifications.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {recentNotifications.map((n) => (
                    <div
                      key={n._id}
                      className="cw-card-muted"
                      style={{
                        borderLeft: n.read ? '1px solid var(--cw-border)' : '3px solid var(--cw-primary)',
                        padding: '10px 14px',
                      }}
                    >
                      <p style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--cw-heading)' }}>{n.title}</p>
                      <p className="cw-field-hint" style={{ marginTop: 2 }}>{n.message}</p>
                      <p className="cw-field-hint" style={{ marginTop: 4 }}>{formatDateTime(n.createdAt)}</p>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
