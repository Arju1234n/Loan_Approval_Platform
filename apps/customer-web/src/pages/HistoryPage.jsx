import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, FileText, ArrowRight } from 'lucide-react'
import { formatINR, formatPercent, formatDate } from '@creditwise/shared-utils'
import { ENDPOINTS } from '@creditwise/api-contracts'
import api from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { TableSkeleton } from '../components/Skeleton'

const STATUS_TABS = [
  { key: '', label: 'All' },
  { key: 'pending_review', label: 'Pending Review' },
  { key: 'under_review', label: 'Under Review' },
  { key: 'info_requested', label: 'Info Requested' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Declined' },
]

export default function HistoryPage() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const { data: apps, loading, error, reload } = useAsyncData(async () => {
    const res = await api.get(ENDPOINTS.APPLICATIONS.LIST_MINE)
    return res.data?.data || []
  }, [])

  const filtered = useMemo(() => {
    return (apps || []).filter((a) => {
      if (statusFilter && a.status !== statusFilter) return false
      if (!search.trim()) return true
      const q = search.trim().toLowerCase()
      return (
        a._id.toLowerCase().includes(q) ||
        a.loanPurpose?.toLowerCase().includes(q) ||
        String(a.loanAmount).includes(q)
      )
    })
  }, [apps, search, statusFilter])

  if (loading) return <TableSkeleton rows={6} />
  if (error) return <ErrorState title="Could not load application history" message={error} onRetry={reload} />

  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <h1 className="cw-page-title">Application History</h1>
          <p className="cw-page-sub">Complete archive of your CreditWise loan requests ({filtered.length} shown).</p>
        </div>
        <Link to="/apply" className="cw-btn cw-btn-primary">New Application</Link>
      </div>

      <div className="cw-card cw-card-compact cw-stack" style={{ gap: 14 }}>
        <div className="cw-tabs" role="tablist" aria-label="Filter by status">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key || 'all'}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab.key}
              className={`cw-tab${statusFilter === tab.key ? ' active' : ''}`}
              onClick={() => setStatusFilter(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="cw-input-wrap" style={{ maxWidth: 400 }}>
          <span className="cw-input-prefix"><Search size={15} /></span>
          <input
            aria-label="Search applications"
            className="cw-input cw-input-with-prefix"
            placeholder="Search by ID, purpose, or amount..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No matching applications"
          description="Try clearing your search filter or submit a new loan application."
          actionLabel="Apply for Loan"
          actionTo="/apply"
        />
      ) : (
        <div className="cw-table-wrap">
          <table className="cw-table">
            <thead>
              <tr>
                <th>Application ID</th>
                <th>Purpose</th>
                <th>Loan Amount</th>
                <th>DTI Ratio</th>
                <th>Status</th>
                <th>Submitted</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((app) => (
                <tr key={app._id}>
                  <td className="cw-mono">#{app._id.slice(-8).toUpperCase()}</td>
                  <td style={{ fontWeight: 500 }}>{app.loanPurpose}</td>
                  <td className="cw-tabular" style={{ fontWeight: 600 }}>{formatINR(app.loanAmount)}</td>
                  <td className="cw-tabular">{formatPercent(app.dtiRatio)}</td>
                  <td><StatusBadge status={app.status} /></td>
                  <td>{formatDate(app.createdAt)}</td>
                  <td>
                    <Link to={`/applications/${app._id}`} className="cw-btn cw-btn-secondary cw-btn-sm">
                      Details <ArrowRight size={13} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
