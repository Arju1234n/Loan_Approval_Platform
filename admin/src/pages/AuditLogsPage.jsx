import { useState } from 'react'
import { Lock, ScrollText } from 'lucide-react'
import { AUDIT_ACTIONS } from '../shared/types'
import { formatDateTime } from '../shared/utils'
import { ENDPOINTS } from '../shared/contracts'
import api from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { TableSkeleton } from '../components/Skeleton'
import { Card } from '../components/Card'
import { FilterDropdown } from '../components/FormField'
import { Pagination } from '../components/DataTable'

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
  const total = result?.total

  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <p className="cw-page-eyebrow">Compliance Governance</p>
          <h1 className="cw-page-title">Immutable Audit Logs</h1>
          <p className="cw-page-sub">Append-only compliance ledger recording every underwriting override, status change, and system update.</p>
        </div>
        <span className="cw-badge cw-badge-info">
          <Lock size={13} /> Read-Only Ledger
        </span>
      </div>

      <Card compact style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <label htmlFor="audit-action-filter" className="cw-label" style={{ margin: 0 }}>Action Type:</label>
        <FilterDropdown
          id="audit-action-filter"
          ariaLabel="Action Type"
          value={action}
          onChange={(val) => { setAction(val); setPage(1) }}
          options={[
            { value: '', label: 'All Actions' },
            ...AUDIT_ACTIONS.map((a) => ({ value: a, label: a })),
          ]}
          style={{ width: 250 }}
        />
      </Card>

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
                      <p style={{ fontWeight: 600, color: 'var(--cw-heading)' }}>{log.adminId?.name || 'Admin'}</p>
                      <p className="cw-field-hint">{log.adminId?.email}</p>
                    </td>
                    <td className="cw-mono">{log.action}</td>
                    <td>{log.targetId ? <span className="cw-id-chip">#{String(log.targetId).slice(-8).toUpperCase()}</span> : (log.target || '—')}</td>
                    <td>{log.details?.previousStatus || '—'}</td>
                    <td>{log.details?.newStatus ? <StatusBadge status={log.details.newStatus} /> : '—'}</td>
                    <td>{log.details?.mlRecommendation || '—'}</td>
                    <td>{log.details?.wasOverride ? <span className="cw-badge cw-badge-warn">Override</span> : 'No'}</td>
                    <td style={{ maxWidth: 260 }}>{log.details?.adminNote || '—'}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(log.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination page={page} totalPages={totalPages} totalItems={total} onPageChange={setPage} />
        </>
      )}
    </div>
  )
}
