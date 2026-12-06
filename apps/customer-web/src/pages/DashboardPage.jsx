import { Link } from 'react-router-dom'
import {
  FilePlus, Clock, CheckCircle2, XCircle, Layers,
  ArrowRight, Bell, FileUp, Activity,
} from 'lucide-react'
import { formatINR, formatDate } from '@creditwise/shared-utils'
import { ENDPOINTS } from '@creditwise/api-contracts'
import api from '../services/api'
import { useAuth } from '../hooks/useAuth'
import { useAsyncData } from '../hooks/useAsyncData'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { CardSkeleton, TableSkeleton } from '../components/Skeleton'

export default function DashboardPage() {
  const { user } = useAuth()
  const { data, loading, error, reload } = useAsyncData(async () => {
    const res = await api.get(ENDPOINTS.CUSTOMERS.DASHBOARD)
    return res.data?.data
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

  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <h1 className="cw-page-title">Welcome back, {user?.name?.split(' ')[0] || 'Applicant'}</h1>
          <p className="cw-page-sub">Overview of your CreditWise loan applications and underwriting milestones.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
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

      {/* KPI Cards */}
      <div className="cw-grid-4">
        <div className="cw-kpi-card">
          <div className="cw-kpi-top">
            <span className="cw-kpi-label">Total Applications</span>
            <span className="cw-kpi-icon cw-kpi-icon-blue"><Layers size={16} /></span>
          </div>
          <p className="cw-kpi-value">{stats.total}</p>
          <span className="cw-kpi-meta">All lifetime requests</span>
        </div>
        <div className="cw-kpi-card">
          <div className="cw-kpi-top">
            <span className="cw-kpi-label">Pending Review</span>
            <span className="cw-kpi-icon cw-kpi-icon-warn"><Clock size={16} /></span>
          </div>
          <p className="cw-kpi-value">{stats.pending}</p>
          <span className="cw-kpi-meta">In underwriting queue</span>
        </div>
        <div className="cw-kpi-card">
          <div className="cw-kpi-top">
            <span className="cw-kpi-label">Approved</span>
            <span className="cw-kpi-icon cw-kpi-icon-success"><CheckCircle2 size={16} /></span>
          </div>
          <p className="cw-kpi-value">{stats.approved}</p>
          <span className="cw-kpi-meta">Cleared by underwriters</span>
        </div>
        <div className="cw-kpi-card">
          <div className="cw-kpi-top">
            <span className="cw-kpi-label">Rejected</span>
            <span className="cw-kpi-icon cw-kpi-icon-danger"><XCircle size={16} /></span>
          </div>
          <p className="cw-kpi-value">{stats.rejected}</p>
          <span className="cw-kpi-meta">Declined with written reason</span>
        </div>
      </div>

      {/* Quick Actions Strip */}
      <div className="cw-grid-3">
        <Link to="/apply" className="cw-card cw-card-compact cw-card-interactive" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="cw-kpi-icon cw-kpi-icon-blue"><FilePlus size={17} /></span>
            <div>
              <p style={{ fontWeight: 600, color: 'var(--cw-heading)', fontSize: '0.9rem' }}>Start New Loan</p>
              <p className="cw-field-hint">4-step affordability wizard</p>
            </div>
          </div>
          <ArrowRight size={15} style={{ color: 'var(--cw-text-muted)' }} />
        </Link>

        <Link to="/documents" className="cw-card cw-card-compact cw-card-interactive" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="cw-kpi-icon cw-kpi-icon-success"><FileUp size={17} /></span>
            <div>
              <p style={{ fontWeight: 600, color: 'var(--cw-heading)', fontSize: '0.9rem' }}>Submit Documents</p>
              <p className="cw-field-hint">Income &amp; collateral files</p>
            </div>
          </div>
          <ArrowRight size={15} style={{ color: 'var(--cw-text-muted)' }} />
        </Link>

        <Link to="/status" className="cw-card cw-card-compact cw-card-interactive" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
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
          <section className="cw-card">
            <div className="cw-row-between" style={{ marginBottom: 16 }}>
              <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Recent Application Activity</h2>
              <Link to="/history" style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--cw-primary)' }}>View all &rarr;</Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recentActivity.map((app) => (
                <Link
                  key={app._id}
                  to={`/applications/${app._id}`}
                  className="cw-card-muted cw-card-interactive"
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}
                >
                  <div>
                    <p style={{ fontWeight: 600, color: 'var(--cw-heading)', fontSize: '0.9rem' }}>
                      {app.loanPurpose} Loan &middot; <span className="cw-tabular">{formatINR(app.loanAmount)}</span>
                    </p>
                    <p className="cw-field-hint">
                      Submitted {formatDate(app.createdAt)} &middot; {app.loanTerm} months
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <StatusBadge status={app.status} />
                    <ArrowRight size={15} style={{ color: 'var(--cw-text-muted)' }} />
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section className="cw-card">
            <div className="cw-row-between" style={{ marginBottom: 18 }}>
              <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Application Progress Overview</h2>
              <Link to="/status" style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--cw-primary)' }}>Full tracker &rarr;</Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {statusTimeline.map((item) => (
                <div key={item.id} className="cw-timeline-row">
                  <div className="cw-row-between" style={{ gap: 8 }}>
                    <span className="cw-mono" style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--cw-slate)' }}>#{item.code}</span>
                    <StatusBadge status={item.status} />
                  </div>
                  <p style={{ marginTop: 4, fontSize: '0.88rem', fontWeight: 600, color: 'var(--cw-heading)' }}>
                    {item.loanPurpose} &middot; {formatINR(item.loanAmount)}
                  </p>
                  <p className="cw-field-hint">Last updated {formatDate(item.updatedAt)}</p>
                  {item.adminNote && (
                    <p style={{ marginTop: 4, fontSize: '0.8rem', color: 'var(--cw-slate)' }}>
                      Underwriter Note: {item.adminNote}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
