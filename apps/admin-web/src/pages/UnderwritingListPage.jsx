import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowUpDown, ChevronLeft, ChevronRight, FileSearch, Search } from 'lucide-react'
import { formatINR, formatPercent, formatDate } from '@creditwise/shared-utils'
import { ENDPOINTS } from '@creditwise/api-contracts'
import api from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { TableSkeleton } from '../components/Skeleton'

const QUEUE_TABS = [
  { key: '', label: 'All Applications' },
  { key: 'pending_review', label: 'Pending Review' },
  { key: 'under_review', label: 'Under Review' },
  { key: 'info_requested', label: 'Info Requested' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
]

export default function UnderwritingListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const urlSearch = searchParams.get('search') || ''
  const urlStatus = searchParams.get('status') || ''

  const [localSearch, setLocalSearch] = useState(null)
  const [localStatus, setLocalStatus] = useState(null)
  const search = localSearch !== null ? localSearch : urlSearch
  const status = localStatus !== null ? localStatus : urlStatus

  const [riskLevel, setRiskLevel] = useState('')
  const [minAmount, setMinAmount] = useState('')
  const [maxAmount, setMaxAmount] = useState('')
  const [sortBy, setSortBy] = useState('createdAt')
  const [sortOrder, setSortOrder] = useState('desc')
  const [page, setPage] = useState(1)

  const { data: result, loading, error, reload } = useAsyncData(async () => {
    const params = {
      page,
      limit: 12,
      sortBy,
      sortOrder,
      ...(search.trim() ? { search: search.trim() } : {}),
      ...(status ? { status } : {}),
      ...(riskLevel ? { riskLevel } : {}),
      ...(minAmount ? { minAmount } : {}),
      ...(maxAmount ? { maxAmount } : {}),
    }
    const res = await api.get(ENDPOINTS.UNDERWRITING.LIST, { params })
    return res.data
  }, [search, status, riskLevel, minAmount, maxAmount, sortBy, sortOrder, page])

  const rows = result?.data || []
  const totalPages = result?.totalPages || 1
  const total = result?.total || rows.length

  const toggleSort = (col) => {
    if (sortBy === col) {
      setSortOrder((o) => (o === 'desc' ? 'asc' : 'desc'))
    } else {
      setSortBy(col)
      setSortOrder('desc')
    }
    setPage(1)
  }

  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <h1 className="cw-page-title">Loan Underwriting Queue</h1>
          <p className="cw-page-sub">Search, filter, inspect ML risk signals, and record human lending decisions ({total} records).</p>
        </div>
      </div>

      {/* Status Filter Tabs + Search & Range Controls */}
      <div className="cw-card cw-card-compact cw-stack" style={{ gap: 14 }}>
        <div className="cw-tabs" role="tablist" aria-label="Underwriting status tabs">
          {QUEUE_TABS.map((tab) => (
            <button
              key={tab.key || 'all'}
              type="button"
              role="tab"
              aria-selected={status === tab.key}
              className={`cw-tab${status === tab.key ? ' active' : ''}`}
              onClick={() => { setLocalStatus(tab.key); setPage(1) }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }}>
          <div className="cw-input-wrap">
            <span className="cw-input-prefix"><Search size={14} /></span>
            <input
              aria-label="Search underwriting queue"
              className="cw-input cw-input-with-prefix"
              placeholder="Applicant, email, or ID..."
              value={search}
              onChange={(e) => {
                const val = e.target.value
                setLocalSearch(val)
                if (urlSearch && !val) setSearchParams({})
                setPage(1)
              }}
            />
          </div>
          <select aria-label="Filter risk level" className="cw-select" value={riskLevel} onChange={(e) => { setRiskLevel(e.target.value); setPage(1) }}>
            <option value="">All Risk Bands</option>
            <option value="Low Risk">Low Risk</option>
            <option value="Moderate Risk">Moderate Risk</option>
            <option value="High Risk">High Risk</option>
          </select>
          <input
            aria-label="Minimum loan amount"
            type="number"
            className="cw-input"
            placeholder="Min Amount (₹)"
            value={minAmount}
            onChange={(e) => { setMinAmount(e.target.value); setPage(1) }}
          />
          <input
            aria-label="Maximum loan amount"
            type="number"
            className="cw-input"
            placeholder="Max Amount (₹)"
            value={maxAmount}
            onChange={(e) => { setMaxAmount(e.target.value); setPage(1) }}
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={8} />
      ) : error ? (
        <ErrorState title="Could not load underwriting queue" message={error} onRetry={reload} />
      ) : rows.length === 0 ? (
        <EmptyState icon={FileSearch} title="No applications match current filters" description="Adjust search terms or status/risk filters." />
      ) : (
        <>
          <div className="cw-table-wrap">
            <table className="cw-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Applicant</th>
                  <th>Purpose</th>
                  <th>
                    <button type="button" className="cw-btn cw-btn-ghost cw-btn-sm" style={{ padding: '2px 4px' }} onClick={() => toggleSort('loanAmount')}>
                      Amount <ArrowUpDown size={12} />
                    </button>
                  </th>
                  <th>
                    <button type="button" className="cw-btn cw-btn-ghost cw-btn-sm" style={{ padding: '2px 4px' }} onClick={() => toggleSort('dtiRatio')}>
                      DTI <ArrowUpDown size={12} />
                    </button>
                  </th>
                  <th>ML Signal</th>
                  <th>Status</th>
                  <th>
                    <button type="button" className="cw-btn cw-btn-ghost cw-btn-sm" style={{ padding: '2px 4px' }} onClick={() => toggleSort('createdAt')}>
                      Submitted <ArrowUpDown size={12} />
                    </button>
                  </th>
                  <th>Review</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((app) => (
                  <tr key={app._id}>
                    <td className="cw-mono">#{app._id.slice(-8).toUpperCase()}</td>
                    <td>
                      <p style={{ fontWeight: 600 }}>{app.userId?.name || 'Unknown'}</p>
                      <p className="cw-field-hint">{app.userId?.email}</p>
                    </td>
                    <td>{app.loanPurpose}</td>
                    <td className="cw-tabular" style={{ fontWeight: 600 }}>{formatINR(app.loanAmount)}</td>
                    <td className="cw-tabular">{formatPercent(app.dtiRatio)}</td>
                    <td>
                      {app.riskLevel ? <StatusBadge status={app.riskLevel} /> : <span className="cw-field-hint">Unavailable</span>}
                    </td>
                    <td><StatusBadge status={app.status} /></td>
                    <td>{formatDate(app.createdAt)}</td>
                    <td>
                      <Link to={`/underwriting/${app._id}`} className="cw-btn cw-btn-secondary cw-btn-sm">
                        Inspect
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="cw-row-between">
            <span className="cw-page-sub">Page {page} of {totalPages}</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="cw-btn cw-btn-secondary cw-btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                <ChevronLeft size={14} /> Prev
              </button>
              <button type="button" className="cw-btn cw-btn-secondary cw-btn-sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
