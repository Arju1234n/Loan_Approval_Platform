import { useState, useMemo, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { History, Search, ArrowRight } from 'lucide-react'
import { useAsyncData } from '../../../hooks/useAsyncData'
import api from '../../../services/api'
import { formatINR } from '../../../utils/format'
import StatusBadge from '../../../components/StatusBadge'
import EmptyState from '../../../components/EmptyState'
import ErrorState from '../../../components/ErrorState'
import { SkeletonTable } from '../../../components/Skeleton'
import './HistoryPage.css'

export default function HistoryPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')

  const fetchHistory = useCallback(async () => {
    const { data } = await api.get('/loans/my-applications')
    return data?.data || []
  }, [])

  const { data: apps, loading, error, reload } = useAsyncData(fetchHistory, [])

  const filtered = useMemo(() => {
    let list = apps
    if (status) list = list.filter((a) => a.status === status)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter((a) =>
        a.loanPurpose?.toLowerCase().includes(q) || a._id.toLowerCase().includes(q)
      )
    }
    return list
  }, [search, status, apps])

  return (
    <div className="history-page">
      <div className="page-header">
        <p className="eyebrow">Applications</p>
        <h1>My History</h1>
      </div>

      <div className="toolbar">
        <div className="search-wrap">
          <Search size={15} />
          <input
            id="history-search"
            type="text"
            placeholder="Search by purpose or ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          id="history-filter"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="filter-select"
        >
          <option value="">All Statuses</option>
          <option value="pending_review">Pending Review</option>
          <option value="pending">Pending</option>
          <option value="under_review">Under Review</option>
          <option value="info_requested">Info Requested</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div className="section-card">
        {loading ? (
          <SkeletonTable rows={5} cols={7} />
        ) : error ? (
          <div style={{ padding: 20 }}>
            <ErrorState title="Failed to load applications" message={error} onRetry={() => reload(false)} />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 20 }}>
            <EmptyState
              icon={History}
              title={apps.length === 0 ? 'No applications yet' : 'No matching applications'}
              description={apps.length === 0 ? 'Submit a loan application to start tracking your credit assessments.' : 'Try clearing your search or status filter.'}
              action={apps.length === 0 ? <Link to="/apply" className="cw-btn cw-btn-primary">Apply Now</Link> : null}
            />
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Purpose</th>
                  <th>Credit Score</th>
                  <th>Status</th>
                  <th>ML Risk Score</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((app) => (
                  <tr key={app._id}>
                    <td>{new Date(app.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="amount-cell">{formatINR(app.loanAmount)}</td>
                    <td>{app.loanPurpose}</td>
                    <td>{app.creditScore}</td>
                    <td><StatusBadge status={app.status} /></td>
                    <td>{app.confidence != null ? `${(app.confidence * 100).toFixed(1)}%` : '—'}</td>
                    <td style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                      <Link to={`/applications/${app._id}`} className="table-link">
                        Details
                      </Link>
                      <Link to={`/result/${app._id}`} className="table-link">
                        Prediction <ArrowRight size={12} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
