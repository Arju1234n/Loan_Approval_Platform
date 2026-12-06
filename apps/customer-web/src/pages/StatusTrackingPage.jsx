import { Link } from 'react-router-dom'
import { CheckCircle2, Clock, FileUp, ArrowRight } from 'lucide-react'
import { formatINR, formatDate } from '@creditwise/shared-utils'
import { ENDPOINTS } from '@creditwise/api-contracts'
import api from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { TableSkeleton } from '../components/Skeleton'

function getMilestones(app) {
  const decided = app.status === 'approved' || app.status === 'rejected'
  const needsInfo = app.status === 'info_requested'
  const underReview = app.status === 'under_review' || decided || needsInfo
  return [
    { label: 'Submitted & Affordability Scored', done: true },
    { label: 'Underwriting Queue Review', done: underReview },
    { label: needsInfo ? 'Additional Info Requested' : 'Verification & Documentation', done: decided || !needsInfo },
    { label: decided ? (app.status === 'approved' ? 'Approved' : 'Declined') : 'Final Underwriting Decision', done: decided },
  ]
}

export default function StatusTrackingPage() {
  const { data: apps, loading, error, reload } = useAsyncData(async () => {
    const res = await api.get(ENDPOINTS.APPLICATIONS.LIST_MINE)
    return res.data?.data || []
  }, [])

  if (loading) return <TableSkeleton rows={5} />
  if (error) return <ErrorState title="Could not load tracking status" message={error} onRetry={reload} />

  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <h1 className="cw-page-title">Application Status Tracking</h1>
          <p className="cw-page-sub">Real-time progress across underwriting stages for all your applications.</p>
        </div>
        <Link to="/apply" className="cw-btn cw-btn-primary">New Application</Link>
      </div>

      {(!apps || apps.length === 0) ? (
        <EmptyState
          icon={Clock}
          title="No applications to track"
          description="Submit your first application to follow live underwriting milestones."
          actionLabel="Apply Now"
          actionTo="/apply"
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {apps.map((app) => {
            const milestones = getMilestones(app)
            return (
              <div key={app._id} className="cw-card">
                <div className="cw-row-between" style={{ marginBottom: 18 }}>
                  <div>
                    <span className="cw-mono cw-field-hint">#{app._id.slice(-8).toUpperCase()}</span>
                    <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--cw-heading)', marginTop: 2 }}>
                      {app.loanPurpose} Loan &mdash; {formatINR(app.loanAmount)} ({app.loanTerm} months)
                    </h2>
                    <p className="cw-field-hint">Submitted {formatDate(app.createdAt)}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <StatusBadge status={app.status} />
                    <Link to={`/applications/${app._id}`} className="cw-btn cw-btn-secondary cw-btn-sm">
                      View Details <ArrowRight size={13} />
                    </Link>
                    <Link to={`/documents?appId=${app._id}`} className="cw-btn cw-btn-ghost cw-btn-sm">
                      <FileUp size={14} /> Upload Docs
                    </Link>
                  </div>
                </div>

                <div className="cw-grid-4">
                  {milestones.map((m, idx) => (
                    <div
                      key={m.label}
                      className="cw-card-muted"
                      style={{
                        borderColor: m.done ? 'var(--cw-success-border)' : 'var(--cw-border)',
                        background: m.done ? 'var(--cw-success-bg)' : 'var(--cw-surface-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                      }}
                    >
                      {m.done ? (
                        <CheckCircle2 size={17} style={{ color: 'var(--cw-success-solid)', flexShrink: 0 }} />
                      ) : (
                        <Clock size={17} style={{ color: 'var(--cw-text-muted)', flexShrink: 0 }} />
                      )}
                      <div>
                        <p className="cw-mono" style={{ fontSize: '0.68rem', color: 'var(--cw-text-muted)' }}>STEP {idx + 1}</p>
                        <p style={{ fontSize: '0.8rem', fontWeight: 600, color: m.done ? 'var(--cw-heading)' : 'var(--cw-text-muted)' }}>
                          {m.label}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
