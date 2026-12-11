import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileText, ArrowRight, FilePlus } from 'lucide-react'
import { formatINR, formatPercent, formatDate } from '../shared/utils'
import { ENDPOINTS } from '../shared/contracts'
import api from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { TableSkeleton } from '../components/Skeleton'
import { Card } from '../components/Card'
import { SearchBar } from '../components/FormField'
import { DataTable } from '../components/DataTable'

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

  const columns = [
    {
      key: 'id',
      header: 'Application ID',
      render: (app) => <span className="cw-id-chip">#{app._id.slice(-8).toUpperCase()}</span>,
    },
    {
      key: 'purpose',
      header: 'Purpose',
      render: (app) => <span style={{ fontWeight: 600, color: 'var(--cw-heading)' }}>{app.loanPurpose}</span>,
    },
    {
      key: 'amount',
      header: 'Loan Amount',
      render: (app) => <span className="cw-tabular" style={{ fontWeight: 600 }}>{formatINR(app.loanAmount)}</span>,
    },
    {
      key: 'dti',
      header: 'DTI Ratio',
      render: (app) => <span className="cw-tabular">{formatPercent(app.dtiRatio)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (app) => <StatusBadge status={app.status} />,
    },
    {
      key: 'submitted',
      header: 'Submitted',
      render: (app) => formatDate(app.createdAt),
    },
    {
      key: 'action',
      header: 'Action',
      render: (app) => (
        <Link to={`/applications/${app._id}`} className="cw-btn cw-btn-secondary cw-btn-sm">
          Details <ArrowRight size={13} />
        </Link>
      ),
    },
  ]

  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <p className="cw-page-eyebrow">Applications</p>
          <h1 className="cw-page-title">Your Loan Applications</h1>
          <p className="cw-page-sub">Review all submitted requests, filter by status, or open an application for full details ({filtered.length} shown).</p>
        </div>
        <Link to="/apply" className="cw-btn cw-btn-primary">
          <FilePlus size={15} /> Apply for Loan
        </Link>
      </div>

      <Card compact className="cw-stack" style={{ gap: 14 }}>
        <div className="cw-tabs" role="tablist" aria-label="Filter by status">
          {STATUS_TABS.map((tab) => {
            const count = tab.key
              ? (apps || []).filter((a) => a.status === tab.key).length
              : (apps || []).length
            return (
              <button
                key={tab.key || 'all'}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab.key}
                className={`cw-tab${statusFilter === tab.key ? ' active' : ''}`}
                onClick={() => setStatusFilter(tab.key)}
              >
                {tab.label} <span style={{ opacity: 0.72 }}>({count})</span>
              </button>
            )
          })}
        </div>

        <SearchBar
          ariaLabel="Search applications"
          placeholder="Search by ID, purpose, or amount..."
          value={search}
          onChange={setSearch}
          style={{ maxWidth: 400 }}
        />
      </Card>

      {filtered.length > 0 && (
        <div className="cw-kv-grid cw-kv-grid-3">
          <div className="cw-kv-item">
            <span className="cw-kv-label">Matching Records</span>
            <span className="cw-kv-value">{filtered.length}</span>
          </div>
          <div className="cw-kv-item">
            <span className="cw-kv-label">Combined Requested Volume</span>
            <span className="cw-kv-value">{formatINR(filtered.reduce((s, a) => s + Number(a.loanAmount || 0), 0))}</span>
          </div>
          <div className="cw-kv-item">
            <span className="cw-kv-label">Approved in Selection</span>
            <span className="cw-kv-value">{filtered.filter((a) => a.status === 'approved').length}</span>
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No matching applications"
          description="Try clearing your search filter or submit a new loan application."
          actionLabel="Apply for Loan"
          actionTo="/apply"
        />
      ) : (
        <DataTable columns={columns} rows={filtered} />
      )}
    </div>
  )
}
