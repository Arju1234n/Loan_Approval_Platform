import { Link } from 'react-router-dom'
import {
  FilePlus, Clock, CheckCircle2, XCircle, Layers,
  ArrowRight, Bell, FileUp, Calculator, ChevronRight,
} from 'lucide-react'
import { formatINR, formatDate, formatDateTime, calculateEstimatedEmi } from '../shared/utils'
import { ENDPOINTS } from '../shared/contracts'
import api from '../services/api'
import { useAuth } from '../hooks/useAuth'
import { useAsyncData } from '../hooks/useAsyncData'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { CardSkeleton, TableSkeleton } from '../components/Skeleton'
import { Card, CardHeader } from '../components/Card'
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
    return <ErrorState title="Could not load financial overview" message={error} onRetry={reload} />
  }

  const stats = data?.stats || { total: 0, pending: 0, approved: 0, rejected: 0 }
  const recentActivity = data?.recentActivity || []
  const statusTimeline = data?.statusTimeline || []
  const unreadNotifications = data?.unreadNotifications || 0
  const recentNotifications = (data?.notifications || []).slice(0, 3)
  const latestApp = recentActivity[0] || null
  const estimatedLatestEmi = latestApp
    ? calculateEstimatedEmi({ loanAmount: latestApp.loanAmount, loanTerm: latestApp.loanTerm })
    : null

  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <p className="cw-page-eyebrow">Welcome, {user?.name?.split(' ')[0] || 'Applicant'}</p>
          <h1 className="cw-page-title">Your Financial Overview</h1>
          <p className="cw-page-sub">Manage active loan applications, review affordability metrics and check underwriting updates.</p>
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

      {/* Connected 4-Metric Financial Strip */}
      <div className="cw-stat-strip">
        <div className="cw-stat-cell">
          <div className="cw-row-between">
            <span className="cw-kpi-label">Total Applications</span>
            <Layers size={15} style={{ color: 'var(--cw-primary)' }} aria-hidden="true" />
          </div>
          <p className="cw-kpi-value">{stats.total}</p>
          <span className="cw-kpi-meta">Submitted requests</span>
        </div>
        <div className="cw-stat-cell">
          <div className="cw-row-between">
            <span className="cw-kpi-label">Pending Review</span>
            <Clock size={15} style={{ color: 'var(--cw-warn-solid)' }} aria-hidden="true" />
          </div>
          <p className="cw-kpi-value">{stats.pending}</p>
          <span className="cw-kpi-meta">In underwriting queue</span>
        </div>
        <div className="cw-stat-cell">
          <div className="cw-row-between">
            <span className="cw-kpi-label">Approved</span>
            <CheckCircle2 size={15} style={{ color: 'var(--cw-success-solid)' }} aria-hidden="true" />
          </div>
          <p className="cw-kpi-value">{stats.approved}</p>
          <span className="cw-kpi-meta">Confirmed by specialists</span>
        </div>
        <div className="cw-stat-cell">
          <div className="cw-row-between">
            <span className="cw-kpi-label">Declined</span>
            <XCircle size={15} style={{ color: 'var(--cw-danger-solid)' }} aria-hidden="true" />
          </div>
          <p className="cw-kpi-value">{stats.rejected}</p>
          <span className="cw-kpi-meta">With written feedback</span>
        </div>
      </div>

      {/* Quick Actions & Latest Affordability Snapshot */}
      <div className="cw-grid-3">
        <Link to="/apply" className="cw-card cw-card-compact cw-card-interactive cw-row-between">
          <div className="cw-row-center">
            <span className="cw-kpi-icon cw-kpi-icon-blue"><FilePlus size={17} /></span>
            <div>
              <p style={{ fontWeight: 600, color: 'var(--cw-heading)', fontSize: '0.9rem' }}>Apply for a Loan</p>
              <p className="cw-field-hint">4-step guided submission</p>
            </div>
          </div>
          <ArrowRight size={15} style={{ color: 'var(--cw-text-muted)' }} />
        </Link>

        <Link to="/calculators" className="cw-card cw-card-compact cw-card-interactive cw-row-between">
          <div className="cw-row-center">
            <span className="cw-kpi-icon cw-kpi-icon-navy"><Calculator size={17} /></span>
            <div>
              <p style={{ fontWeight: 600, color: 'var(--cw-heading)', fontSize: '0.9rem' }}>EMI &amp; Eligibility Check</p>
              <p className="cw-field-hint">Test monthly payments &amp; DTI</p>
            </div>
          </div>
          <ArrowRight size={15} style={{ color: 'var(--cw-text-muted)' }} />
        </Link>

        <Link to="/documents" className="cw-card cw-card-compact cw-card-interactive cw-row-between">
          <div className="cw-row-center">
            <span className="cw-kpi-icon cw-kpi-icon-success"><FileUp size={17} /></span>
            <div>
              <p style={{ fontWeight: 600, color: 'var(--cw-heading)', fontSize: '0.9rem' }}>Upload Documents</p>
              <p className="cw-field-hint">Income &amp; collateral proofs</p>
            </div>
          </div>
          <ArrowRight size={15} style={{ color: 'var(--cw-text-muted)' }} />
        </Link>
      </div>

      {latestApp && (
        <div className="cw-card cw-card-compact">
          <div className="cw-kv-grid cw-kv-grid-3">
            <div className="cw-kv-item">
              <span className="cw-kv-label">Latest Application</span>
              <span className="cw-kv-value" style={{ fontSize: '0.95rem' }}>
                {latestApp.loanPurpose} &middot; {formatINR(latestApp.loanAmount)} ({latestApp.loanTerm}m)
              </span>
            </div>
            <div className="cw-kv-item">
              <span className="cw-kv-label">Estimated Monthly EMI (10.5% APR)</span>
              <span className="cw-kv-value" style={{ fontSize: '0.95rem', color: 'var(--cw-primary)' }}>
                {estimatedLatestEmi ? `${formatINR(estimatedLatestEmi)}/mo` : '—'}
              </span>
            </div>
            <div className="cw-kv-item">
              <span className="cw-kv-label">Verified DTI Ratio</span>
              <span className="cw-kv-value" style={{ fontSize: '0.95rem' }}>
                {typeof latestApp.dtiRatio === 'number'
                  ? `${(latestApp.dtiRatio * 100).toFixed(1)}% (${latestApp.dtiRatio <= 0.35 ? 'Target ≤35%' : 'Above 35% Target'})`
                  : 'Pending assessment'}
              </span>
            </div>
          </div>
        </div>
      )}

      {recentActivity.length === 0 ? (
        <EmptyState
          icon={FilePlus}
          title="No loan applications yet"
          description="Use our EMI calculator to plan your terms or start a four-step loan application when you are ready."
          actionLabel="Apply for Loan"
          actionTo="/apply"
        />
      ) : (
        <div className="cw-grid-2" style={{ alignItems: 'start' }}>
          <Card>
            <CardHeader
              title="Your Loan Applications"
              subtitle="Recent requests and underwriting status"
              action={
                <Link to="/history" style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--cw-primary)' }}>
                  View all &rarr;
                </Link>
              }
            />
            <div className="cw-ledger-list">
              {recentActivity.map((app) => (
                <Link
                  key={app._id}
                  to={`/applications/${app._id}`}
                  className="cw-ledger-row"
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
                title="Application Status"
                subtitle="Latest milestone updates"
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
                emptyMessage="No status milestones yet."
              />
            </Card>

            <Card>
              <CardHeader
                title="Recent Notifications"
                subtitle="Alerts on your active applications"
                action={
                  <Link to="/notifications" style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--cw-primary)' }}>
                    All notifications &rarr;
                  </Link>
                }
              />
              {recentNotifications.length === 0 ? (
                <p className="cw-page-sub">No recent alerts. Updates appear here when your application changes status.</p>
              ) : (
                <div className="cw-ledger-list">
                  {recentNotifications.map((n) => (
                    <div
                      key={n._id}
                      className="cw-ledger-row"
                      style={{
                        borderLeft: n.read ? undefined : '3px solid var(--cw-primary)',
                        flexDirection: 'column',
                        alignItems: 'flex-start',
                        gap: 3,
                      }}
                    >
                      <p style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--cw-heading)' }}>{n.title}</p>
                      <p className="cw-field-hint">{n.message}</p>
                      <p className="cw-field-hint">{formatDateTime(n.createdAt)}</p>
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
