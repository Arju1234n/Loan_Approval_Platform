import { Link } from 'react-router-dom'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts'
import { Layers, Clock, CheckCircle2, XCircle, ArrowRight } from 'lucide-react'
import { formatDateTime } from '@creditwise/shared-utils'
import { ENDPOINTS } from '@creditwise/api-contracts'
import api from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { CardSkeleton, TableSkeleton } from '../components/Skeleton'

const RISK_COLORS = ['#12B76A', '#F79009', '#F04438', '#667085']

export default function ExecutiveDashboardPage() {
  const { data, loading, error, reload } = useAsyncData(async () => {
    const res = await api.get(ENDPOINTS.ADMIN.DASHBOARD)
    return res.data?.data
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
          <h1 className="cw-page-title">Executive Operations Dashboard</h1>
          <p className="cw-page-sub">Portfolio volume, ML risk distribution, and recent underwriting governance activity.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/analytics" className="cw-btn cw-btn-secondary">Analytics &amp; Fairness</Link>
          <Link to="/underwriting" className="cw-btn cw-btn-primary">
            Open Underwriting Queue <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="cw-grid-4">
        <div className="cw-kpi-card">
          <div className="cw-kpi-top">
            <span className="cw-kpi-label">Total Loan Applications</span>
            <span className="cw-kpi-icon cw-kpi-icon-blue"><Layers size={16} /></span>
          </div>
          <p className="cw-kpi-value">{cards.totalApplications || 0}</p>
          <span className="cw-kpi-meta">{cards.totalUsers || 0} registered accounts</span>
        </div>
        <div className="cw-kpi-card">
          <div className="cw-kpi-top">
            <span className="cw-kpi-label">Pending Reviews</span>
            <span className="cw-kpi-icon cw-kpi-icon-warn"><Clock size={16} /></span>
          </div>
          <p className="cw-kpi-value">{cards.pending || 0}</p>
          <span className="cw-kpi-meta">Awaiting specialist decision</span>
        </div>
        <div className="cw-kpi-card">
          <div className="cw-kpi-top">
            <span className="cw-kpi-label">Approved Loans</span>
            <span className="cw-kpi-icon cw-kpi-icon-success"><CheckCircle2 size={16} /></span>
          </div>
          <p className="cw-kpi-value">{cards.approved || 0}</p>
          <span className="cw-kpi-meta">{cards.approvalRate ?? 0}% portfolio approval rate</span>
        </div>
        <div className="cw-kpi-card">
          <div className="cw-kpi-top">
            <span className="cw-kpi-label">Rejected Loans</span>
            <span className="cw-kpi-icon cw-kpi-icon-danger"><XCircle size={16} /></span>
          </div>
          <p className="cw-kpi-value">{cards.rejected || 0}</p>
          <span className="cw-kpi-meta">Logged with audit reasons</span>
        </div>
      </div>

      {/* Charts */}
      <div className="cw-grid-2">
        <section className="cw-card">
          <div className="cw-row-between" style={{ marginBottom: 14 }}>
            <div>
              <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Monthly Approval &amp; Rejection Volume</h2>
              <p className="cw-field-hint">Aggregated application outcomes by submission month</p>
            </div>
          </div>
          {volumeChart.length === 0 ? (
            <EmptyState title="No volume data yet" description="Application volume charts populate automatically as submissions arrive." />
          ) : (
            <div style={{ width: '100%', height: 250 }}>
              <ResponsiveContainer>
                <BarChart data={volumeChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" />
                  <XAxis dataKey="month" fontSize={12} stroke="#667085" />
                  <YAxis fontSize={12} allowDecimals={false} stroke="#667085" />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="approved" name="Approved" fill="#12B76A" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="rejected" name="Rejected" fill="#F04438" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="other" name="Pending / Review" fill="#2563EB" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="cw-card">
          <div style={{ marginBottom: 14 }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>ML Risk Distribution</h2>
            <p className="cw-field-hint">Decision-support tier distribution across submitted applications</p>
          </div>
          {riskDistribution.length === 0 ? (
            <EmptyState title="No risk distribution yet" description="Risk bands populate once applications are scored." />
          ) : (
            <div style={{ width: '100%', height: 250 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={riskDistribution} dataKey="count" nameKey="riskLevel" innerRadius={54} outerRadius={86} paddingAngle={2}>
                    {riskDistribution.map((entry, idx) => (
                      <Cell key={entry.riskLevel} fill={RISK_COLORS[idx % RISK_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {/* Recent Administrative Activity */}
      <section className="cw-card">
        <div className="cw-row-between" style={{ marginBottom: 14 }}>
          <div>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Recent Administrative Activities</h2>
            <p className="cw-field-hint">Latest immutable ledger entries</p>
          </div>
          <Link to="/audit-logs" style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--cw-primary)' }}>Full audit trail &rarr;</Link>
        </div>
        <div className="cw-table-wrap">
          <table className="cw-table">
            <thead>
              <tr>
                <th>Admin</th>
                <th>Action</th>
                <th>New Status</th>
                <th>Decision Reason</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {recentDecisions.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--cw-text-muted)' }}>No administrative decisions recorded yet.</td></tr>
              ) : recentDecisions.map((log) => (
                <tr key={log._id}>
                  <td style={{ fontWeight: 600 }}>{log.adminId?.name || 'Admin'}</td>
                  <td className="cw-mono">{log.action}</td>
                  <td>{log.details?.newStatus ? <StatusBadge status={log.details.newStatus} /> : '—'}</td>
                  <td>{log.details?.adminNote || '—'}</td>
                  <td>{formatDateTime(log.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
