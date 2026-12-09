import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Users, ShieldBan, ShieldCheck, Eye, X, FileText } from 'lucide-react'
import { formatINR, formatDate } from '../shared/utils'
import { ENDPOINTS, CONSTRAINTS } from '../shared/contracts'
import api from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import StatusBadge from '../components/StatusBadge'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { TableSkeleton } from '../components/Skeleton'
import { Card, CardHeader } from '../components/Card'
import Button from '../components/Button'
import { SearchBar } from '../components/FormField'

export default function ApplicantsPage() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [selectedUserId, setSelectedUserId] = useState(null)
  const [userDetail, setUserDetail] = useState(null)
  const [statusTarget, setStatusTarget] = useState(null)
  const [reason, setReason] = useState('')
  const [updating, setUpdating] = useState(false)

  const { data: result, loading, error, reload } = useAsyncData(async () => {
    const res = await api.get(ENDPOINTS.ADMIN.USERS, {
      params: {
        role: 'user',
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
      },
    })
    return res.data?.data || []
  }, [search, statusFilter])

  const inspectApplicant = async (id) => {
    setSelectedUserId(id)
    try {
      const { data } = await api.get(ENDPOINTS.ADMIN.APPLICANT_DETAIL.replace(':id', id))
      setUserDetail(data.data)
    } catch (err) {
      toast.error(err.message)
      setSelectedUserId(null)
    }
  }

  const confirmToggleStatus = async () => {
    if (!statusTarget || reason.trim().length < CONSTRAINTS.MIN_DECISION_REASON_LENGTH) return
    setUpdating(true)
    try {
      await api.patch(ENDPOINTS.ADMIN.UPDATE_USER_STATUS.replace(':id', statusTarget._id), {
        isActive: statusTarget.isActive === false,
        reason: reason.trim(),
      })
      toast.success('Applicant account status updated')
      setStatusTarget(null)
      setReason('')
      reload()
      if (selectedUserId === statusTarget._id) inspectApplicant(statusTarget._id)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <p className="cw-page-eyebrow">Customer Directory</p>
          <h1 className="cw-page-title">Applicant Management</h1>
          <p className="cw-page-sub">Search borrower profiles, view application histories, and manage account access status.</p>
        </div>
      </div>

      <Card compact className="cw-row-between" style={{ gap: 12 }}>
        <div className="cw-tabs" role="tablist" aria-label="Account status filter">
          {[
            { key: '', label: 'All Accounts' },
            { key: 'active', label: 'Active' },
            { key: 'disabled', label: 'Disabled' },
          ].map((tab) => (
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

        <SearchBar
          ariaLabel="Search applicants"
          placeholder="Search applicant name or email..."
          value={search}
          onChange={setSearch}
          style={{ flex: '1 1 260px', maxWidth: 360 }}
        />
      </Card>

      {loading ? (
        <TableSkeleton rows={6} />
      ) : error ? (
        <ErrorState title="Could not load applicants" message={error} onRetry={reload} />
      ) : (!result || result.length === 0) ? (
        <EmptyState icon={Users} title="No applicants found" description="No registered customers match the current search filter." />
      ) : (
        <div className={userDetail ? 'cw-split-equal' : ''}>
          <div className="cw-table-wrap">
            <table className="cw-table">
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Phone</th>
                  <th>Applications</th>
                  <th>Account Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {result.map((u) => {
                  const active = u.isActive !== false
                  return (
                    <tr key={u._id}>
                      <td>
                        <div className="cw-row-center" style={{ gap: 10, flexWrap: 'nowrap' }}>
                          <span style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--cw-primary-soft)', color: 'var(--cw-primary)', fontWeight: 700, fontSize: '0.8rem', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                            {u.name?.[0]?.toUpperCase() || 'U'}
                          </span>
                          <div>
                            <p style={{ fontWeight: 600, color: 'var(--cw-heading)' }}>{u.name}</p>
                            <p className="cw-field-hint">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td>{u.phone || '—'}</td>
                      <td className="cw-mono">{u.applicationCount ?? 0}</td>
                      <td>
                        <span className={`cw-badge ${active ? 'cw-badge-success' : 'cw-badge-danger'}`}>
                          <span className="cw-badge-dot" aria-hidden="true" />
                          {active ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>{formatDate(u.createdAt)}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <Button variant="secondary" size="sm" onClick={() => inspectApplicant(u._id)}>
                            <Eye size={13} /> Profile
                          </Button>
                          <Button
                            variant={active ? 'danger' : 'success'}
                            size="sm"
                            onClick={() => setStatusTarget(u)}
                          >
                            {active ? <ShieldBan size={13} /> : <ShieldCheck size={13} />}
                            {active ? 'Disable' : 'Enable'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {userDetail && (
            <Card>
              <CardHeader
                title={userDetail.user.name}
                subtitle={`${userDetail.user.email} · ${userDetail.user.phone || 'No phone on file'}`}
                action={(
                  <button type="button" className="cw-btn cw-btn-ghost cw-btn-sm" aria-label="Close applicant profile" onClick={() => setUserDetail(null)}>
                    <X size={16} /> Close
                  </button>
                )}
              />
              <div className="cw-kv-grid" style={{ marginBottom: 16 }}>
                <div className="cw-kv-item">
                  <span className="cw-kv-label">Account Status</span>
                  <span className="cw-kv-value" style={{ fontSize: '0.88rem' }}>{userDetail.user.isActive !== false ? 'Active' : 'Disabled'}</span>
                </div>
                <div className="cw-kv-item">
                  <span className="cw-kv-label">Total Applications</span>
                  <span className="cw-kv-value">{userDetail.applications.length}</span>
                </div>
                {userDetail.user.address && (
                  <div className="cw-kv-item" style={{ gridColumn: '1 / -1' }}>
                    <span className="cw-kv-label">Address on File</span>
                    <span className="cw-kv-value" style={{ fontSize: '0.86rem', fontWeight: 500 }}>{userDetail.user.address}</span>
                  </div>
                )}
              </div>

              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--cw-heading)', marginBottom: 10 }}>
                Application History ({userDetail.applications.length})
              </h3>
              {userDetail.applications.length === 0 ? (
                <p className="cw-page-sub">No loan applications submitted.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {userDetail.applications.map((a) => (
                    <Link key={a._id} to={`/underwriting/${a._id}`} className="cw-card-muted cw-card-interactive cw-row-between">
                      <div>
                        <p style={{ fontWeight: 600, color: 'var(--cw-heading)' }}>{a.loanPurpose} &middot; {formatINR(a.loanAmount)}</p>
                        <p className="cw-field-hint" style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                          <span>{formatDate(a.createdAt)}</span>
                          {Array.isArray(a.documents) && a.documents.length > 0 && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                              &middot; <FileText size={11} /> {a.documents.length} docs
                            </span>
                          )}
                        </p>
                      </div>
                      <StatusBadge status={a.status} />
                    </Link>
                  ))}
                </div>
              )}
            </Card>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(statusTarget)}
        title={statusTarget?.isActive === false ? `Enable Account (${statusTarget?.name})` : `Disable Account (${statusTarget?.name})`}
        description="Account status changes are recorded in the immutable audit log and immediately apply to sign-ins."
        confirmLabel={updating ? 'Saving...' : 'Confirm Status Update'}
        confirmVariant={statusTarget?.isActive === false ? 'success' : 'danger'}
        disabled={updating || reason.trim().length < CONSTRAINTS.MIN_DECISION_REASON_LENGTH}
        onConfirm={confirmToggleStatus}
        onCancel={() => setStatusTarget(null)}
      >
        <div className="cw-field">
          <label htmlFor="user-status-reason" className="cw-label">Mandatory Reason (min 5 characters)</label>
          <textarea
            id="user-status-reason"
            rows={3}
            className="cw-textarea"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Document compliance or verification reason..."
          />
        </div>
      </ConfirmDialog>
    </div>
  )
}
