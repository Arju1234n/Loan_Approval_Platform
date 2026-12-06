import { useState } from 'react'
import { Lock, ScrollText } from 'lucide-react'
import { AUDIT_ACTIONS } from '@creditwise/shared-types'
import { formatDateTime } from '@creditwise/shared-utils'
import { ENDPOINTS } from '@creditwise/api-contracts'
import api from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { TableSkeleton } from '../components/Skeleton'

export default function AuditLogsPage() {
  const [action, setAction] = useState('')
  const [page, setPage] = useState(1)

  const { data: result, loading, error, reload } = useAsyncData(async () => {
    const res = await api.get(ENDPOINTS.AUDIT_LOGS.LIST, {
      params: {
        page,
        limit: 25,
        ...(action ? { action } : {}),
      },
    })
    return res.data
  }, [action, page])

  const logs = result?.data || []
  const totalPages = result?.totalPages || 1

  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <h1 className="cw-page-title">Immutable Audit Logs</h1>
          <p className="cw-page-sub">Append-only compliance ledger recording every underwriting override, status change, and system update.</p>
        </div>
        <span className="cw-badge cw-badge-info">
          <Lock size={13} /> Read-Only Ledger
        </span>
      </div>

      <div className="cw-card cw-card-compact" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <label htmlFor="audit-action-filter" className="cw-label" style={{ margin: 0 }}>Action Type:</label>
        <select id="audit-action-filter" className="cw-select" style={{ width: 240 }} value={action} onChange={(e) => { setAction(e.target.value); setPage(1) }}>
          <option value="">All Actions</option>
          {AUDIT_ACTIONS.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>

      {loading ? (
        <TableSkeleton rows={8} />
      ) : error ? (
        <ErrorState title="Could not load audit ledger" message={error} onRetry={reload} />
      ) : logs.length === 0 ? (
        <EmptyState icon={ScrollText} title="No audit logs found" description="Administrative decisions and exports will appear here." />
      ) : (
        <>
          <div className="cw-table-wrap">
            <table className="cw-table">
              <thead>
                <tr>
                  <th>Admin Identity</th>
                  <th>Action</th>
                  <th>Target</th>
                  <th>Prev Status</th>
                  <th>New Status</th>
                  <th>ML Rec.</th>
                  <th>Override</th>
                  <th>Reason</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log._id}>
                    <td>
                      <p style={{ fontWeight: 600 }}>{log.adminId?.name || 'Admin'}</p>
                      <p className="cw-field-hint">{log.adminId?.email}</p>
                    </td>
                    <td className="cw-mono">{log.action}</td>
                    <td className="cw-mono">{log.targetId ? `#${String(log.targetId).slice(-8).toUpperCase()}` : log.target || '—'}</td>
                    <td>{log.details?.previousStatus || '—'}</td>
                    <td>{log.details?.newStatus ? <StatusBadge status={log.details.newStatus} /> : '—'}</td>
                    <td>{log.details?.mlRecommendation || '—'}</td>
                    <td>{log.details?.wasOverride ? <span className="cw-badge cw-badge-warn">Override</span> : 'No'}</td>
                    <td style={{ maxWidth: 260 }}>{log.details?.adminNote || '—'}</td>
                    <td>{formatDateTime(log.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="cw-row-between">
            <span className="cw-page-sub">Page {page} of {totalPages}</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="cw-btn cw-btn-secondary cw-btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
              <button type="button" className="cw-btn cw-btn-secondary cw-btn-sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
