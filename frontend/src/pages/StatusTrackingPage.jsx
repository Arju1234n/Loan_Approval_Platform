import { Link } from 'react-router-dom'
import { CheckCircle2, Clock, FileUp, ArrowRight, AlertTriangle } from 'lucide-react'
import { formatINR, formatDate } from '../shared/utils'
import { ENDPOINTS } from '../shared/contracts'
import api from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { TableSkeleton } from '../components/Skeleton'
import { Card } from '../components/Card'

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
          <p className="cw-page-eyebrow">Live Milestone Tracker</p>
          <h1 className="cw-page-title">Application Status Tracking</h1>
          <p className="cw-page-sub">Real-time progress across underwriting stages for all your submitted loan requests.</p>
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {apps.map((app) => {
            const milestones = getMilestones(app)
            const completedCount = milestones.filter((m) => m.done).length
            const pct = Math.round((completedCount / milestones.length) * 100)
            return (
              <Card key={app._id}>
                <div className="cw-card-header" style={{ marginBottom: 14 }}>
                  <div>
                    <div className="cw-row-center" style={{ gap: 8 }}>
                      <span className="cw-id-chip">#{app._id.slice(-8).toUpperCase()}</span>
                      <span className="cw-mono cw-field-hint">{completedCount} of {milestones.length} stages ({pct}%)</span>
                    </div>
                    <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--cw-heading)', marginTop: 8 }}>
                      {app.loanPurpose} Loan &mdash; <span className="cw-tabular">{formatINR(app.loanAmount)}</span> ({app.loanTerm} months)
                    </h2>
                    <p className="cw-field-hint">Submitted {formatDate(app.createdAt)}</p>
                  </div>
                  <div className="cw-row-center">
                    <StatusBadge status={app.status} />
                    <Link to={`/applications/${app._id}`} className="cw-btn cw-btn-secondary cw-btn-sm">
                      View Details <ArrowRight size={13} />
                    </Link>
                    <Link to={`/documents?appId=${app._id}`} className="cw-btn cw-btn-ghost cw-btn-sm">
                      <FileUp size={14} /> Upload Docs
                    </Link>
                  </div>
                </div>

                <div className="cw-meter-track" style={{ height: 5, marginBottom: 16 }} aria-hidden="true">
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      background: app.status === 'rejected' ? 'var(--cw-danger-solid)' : (app.status === 'approved' ? 'var(--cw-success-solid)' : 'var(--cw-primary)'),
                      transition: 'width 0.25s ease',
                    }}
                  />
                </div>

                {app.status === 'info_requested' && (
                  <div className="cw-alert cw-alert-warn" style={{ marginBottom: 16 }}>
                    <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>
                      <strong>Action Needed:</strong> Underwriting requested clarification{app.adminNote ? ` — "${app.adminNote}"` : '.'}{' '}
                      <Link to={`/applications/${app._id}`} style={{ textDecoration: 'underline', fontWeight: 600 }}>Respond now</Link>
                    </span>
                  </div>
                )}

                <div className="cw-pipeline">
                  {milestones.map((m, idx) => (
                    <div
                      key={m.label}
                      className={`cw-pipeline-step${m.done ? ' done' : (app.status === 'info_requested' && idx === 2 ? ' warn' : '')}`}
                    >
                      {m.done ? (
                        <CheckCircle2 size={17} style={{ color: 'var(--cw-success-solid)', flexShrink: 0, marginTop: 2 }} />
                      ) : (
                        <Clock size={17} style={{ color: 'var(--cw-text-muted)', flexShrink: 0, marginTop: 2 }} />
                      )}
                      <div>
                        <p className="cw-mono" style={{ fontSize: '0.68rem', color: 'var(--cw-text-muted)' }}>STAGE 0{idx + 1}</p>
                        <p style={{ fontSize: '0.82rem', fontWeight: 600, color: m.done ? 'var(--cw-heading)' : 'var(--cw-text-muted)', marginTop: 2 }}>
                          {m.label}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
