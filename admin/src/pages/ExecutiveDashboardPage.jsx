import { Link } from 'react-router-dom'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts'
import { Layers, Clock, CheckCircle2, XCircle, ArrowRight, IndianRupee } from 'lucide-react'
import { formatDateTime, formatINR, formatDate } from '../shared/utils'
import { ENDPOINTS } from '../shared/contracts'
import api from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { CardSkeleton, TableSkeleton } from '../components/Skeleton'
import { Card, CardHeader, StatCard } from '../components/Card'

const RISK_COLORS = ['#10B981', '#F59E0B', '#EF4444', '#64748B']

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="cw-chart-tooltip">
      {label && <p style={{ fontWeight: 700, marginBottom: 4 }}>{label}</p>}
      {payload.map((entry) => (
        <p key={entry.name} style={{ display: 'flex', justifyContent: 'space-between', gap: 14 }}>
          <span style={{ color: '#D0D5DD' }}>{entry.name}:</span>
          <strong className="cw-tabular">{entry.value}</strong>
        </p>
      ))}
    </div>
  )
}

export default function ExecutiveDashboardPage() {
  const { data, loading, error, reload } = useAsyncData(async () => {
    const [dashRes, analyticsRes] = await Promise.all([
      api.get(ENDPOINTS.ADMIN.DASHBOARD),
      api.get(ENDPOINTS.ANALYTICS.OVERVIEW).catch(() => null),
    ])
    const dashData = dashRes?.data?.data || {}
    const analyticsData = analyticsRes?.data?.data || null
    return {
      ...dashData,
      averageLoanAmount: analyticsData?.averageLoanAmount ?? null,
    }
  }, [])

  if (loading) {
    return (
      <div className="cw-stack">
        <CardSkeleton count={4} />
        <TableSkeleton rows={5} />
      </div>
    )
  }

  if (error) return <ErrorState title="Failed to load executive dashboard" message={error} onRetry={reload} />

  const cards = data?.cards || {}
  const riskDistribution = data?.riskDistribution || []
  const recentDecisions = data?.recentDecisions || []
  const recentApplications = data?.recentApplications || []

  const volumeMap = new Map()
  for (const row of data?.monthlyVolume || []) {
    const entry = volumeMap.get(row.month) || { month: row.month, approved: 0, rejected: 0, other: 0 }
    if (row.status === 'approved') entry.approved += row.count
    else if (row.status === 'rejected') entry.rejected += row.count
    else entry.other += row.count
    volumeMap.set(row.month, entry)
  }
  const volumeChart = Array.from(volumeMap.values())

  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <p className="cw-page-eyebrow">Underwriting Operations</p>
          <h1 className="cw-page-title">Executive Operations Dashboard</h1>
          <p className="cw-page-sub">Portfolio volume, ML risk distribution, pending queue activity, and governance ledger.</p>
        </div>
        <div className="cw-row-center">
          <Link to="/analytics" className="cw-btn cw-btn-secondary">Analytics &amp; Fairness</Link>
          <Link to="/underwriting" className="cw-btn cw-btn-primary">
            Open Underwriting Queue <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="cw-grid-4">
        <StatCard
          label="Total Loan Applications"
          value={cards.totalApplications || 0}
          meta={`${cards.totalUsers || 0} registered accounts`}
          icon={Layers}
          tone="blue"
        />
        <StatCard
          label="Pending Reviews"
          value={cards.pending || 0}
          meta="Awaiting specialist decision"
          icon={Clock}
          tone="warn"
        />
        <StatCard
          label="Approved Loans"
          value={cards.approved || 0}
          meta={`${cards.approvalRate ?? 0}% portfolio approval rate`}
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          label={typeof data?.averageLoanAmount === 'number' ? 'Average Loan Amount' : 'Rejected Loans'}
          value={typeof data?.averageLoanAmount === 'number' ? formatINR(data.averageLoanAmount) : (cards.rejected || 0)}
          meta={typeof data?.averageLoanAmount === 'number' ? `${cards.rejected || 0} rejected applications` : 'Logged with audit reasons'}
          icon={typeof data?.averageLoanAmount === 'number' ? IndianRupee : XCircle}
          tone={typeof data?.averageLoanAmount === 'number' ? 'navy' : 'danger'}
        />
      </div>

      {/* Charts */}
      <div className="cw-grid-2">
        <Card>
          <CardHeader
            title="Monthly Approval & Rejection Volume"
            subtitle="Aggregated application outcomes by submission month"
          />
          {volumeChart.length === 0 ? (
            <EmptyState title="No volume data yet" description="Application volume charts populate automatically as submissions arrive." />
          ) : (
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <BarChart data={volumeChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" vertical={false} />
                  <XAxis dataKey="month" fontSize={12} stroke="#667085" tickLine={false} />
                  <YAxis fontSize={12} allowDecimals={false} stroke="#667085" tickLine={false} axisLine={false} />
                  <Tooltip content={<ChartTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                  <Bar dataKey="approved" name="Approved" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="rejected" name="Rejected" fill="#EF4444" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="other" name="Pending / Review" fill="#2563EB" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card>
          <CardHeader
            title="ML Risk Distribution"
            subtitle="Decision-support tier distribution across submitted applications"
          />
          {riskDistribution.length === 0 ? (
            <EmptyState title="No risk distribution yet" description="Risk bands populate once applications are scored." />
          ) : (
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={riskDistribution} dataKey="count" nameKey="riskLevel" innerRadius={58} outerRadius={90} paddingAngle={3}>
                    {riskDistribution.map((entry, idx) => (
                      <Cell key={entry.riskLevel} fill={RISK_COLORS[idx % RISK_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* Queue Preview + Recent Admin Activity */}
      <div className="cw-grid-2" style={{ alignItems: 'start' }}>
        <Card>
          <CardHeader
            title="Recent Underwriting Submissions"
            subtitle="Latest incoming requests ready for inspection"
            action={
              <Link to="/underwriting" style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--cw-primary)' }}>
                Full queue &rarr;
              </Link>
            }
          />
          {recentApplications.length === 0 ? (
            <p className="cw-page-sub">No recent loan submissions to review.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recentApplications.map((app) => (
                <Link
                  key={app._id}
                  to={`/underwriting/${app._id}`}
                  className="cw-card-muted cw-card-interactive cw-row-between"
                  style={{ background: 'var(--cw-surface)' }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div className="cw-row-center" style={{ gap: 8, marginBottom: 4 }}>
                      <span className="cw-id-chip">#{String(app._id || '').slice(-8).toUpperCase()}</span>
                      <p style={{ fontWeight: 600, color: 'var(--cw-heading)', fontSize: '0.88rem' }}>
                        {app.userId?.name || 'Applicant'} &middot; <span className="cw-tabular">{formatINR(app.loanAmount)}</span>
                      </p>
                    </div>
                    <p className="cw-field-hint">
                      {app.loanPurpose} &middot; Submitted {formatDate(app.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={app.status} />
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Recent Administrative Activities"
            subtitle="Latest immutable ledger entries"
            action={
              <Link to="/audit-logs" style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--cw-primary)' }}>
                Full audit trail &rarr;
              </Link>
            }
          />
          <div className="cw-table-wrap">
            <table className="cw-table">
              <thead>
                <tr>
                  <th>Admin</th>
                  <th>New Status</th>
                  <th>Decision Reason</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {recentDecisions.length === 0 ? (
                  <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--cw-text-muted)' }}>No administrative decisions recorded yet.</td></tr>
                ) : recentDecisions.map((log) => (
                  <tr key={log._id}>
                    <td>
                      <p style={{ fontWeight: 600 }}>{log.adminId?.name || 'Admin'}</p>
                      <p className="cw-mono cw-field-hint">{log.action}</p>
                    </td>
                    <td>{log.details?.newStatus ? <StatusBadge status={log.details.newStatus} /> : '—'}</td>
                    <td style={{ maxWidth: 200 }}>{log.details?.adminNote || '—'}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(log.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  )
}
