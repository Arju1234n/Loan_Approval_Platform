import { Fragment, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  Users, FileText, CheckCircle, XCircle, TrendingUp, Search,
  ShieldCheck, Clock, RefreshCw, ChevronDown, ChevronUp,
  Cpu, BarChart3, AlertCircle, ExternalLink,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useAsyncData } from '../../../hooks/useAsyncData'
import api from '../../../services/api'
import { fetchModelMetadata } from '../../../services/mlMetadata'
import { formatINR } from '../../../utils/format'
import StatusBadge from '../../../components/StatusBadge'
import ErrorState from '../../../components/ErrorState'
import ConfirmDialog from '../../../components/ConfirmDialog'
import { SkeletonCards, SkeletonTable } from '../../../components/Skeleton'
import './AdminDashboard.css'

function OverrideModal({ app, action, onConfirm, onCancel }) {
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)

  const ACTION_CONFIG = {
    approved:       { label: 'Approve', color: 'primary' },
    rejected:       { label: 'Reject', color: 'danger' },
    info_requested: { label: 'Request Additional Info', color: 'primary' },
    under_review:   { label: 'Mark Under Review', color: 'primary' },
  }
  const cfg = ACTION_CONFIG[action]

  const handleConfirm = async () => {
    if (note.trim().length < 5) {
      toast.error('A mandatory reason (at least 5 characters) is required.')
      return
    }
    setLoading(true)
    await onConfirm(note.trim())
    setLoading(false)
  }

  return (
    <ConfirmDialog
      open
      title={`${cfg.label} Application`}
      description={`${app.userId?.name || 'Applicant'} — ${formatINR(app.loanAmount)} (${app.loanPurpose})`}
      confirmLabel={`Confirm ${cfg.label}`}
      variant={cfg.color}
      loading={loading}
      disabled={note.trim().length < 5}
      onConfirm={handleConfirm}
      onCancel={onCancel}
    >
      <div className="modal-info">
        <div className="modal-info-row">
          <span>Current Status</span>
          <StatusBadge status={app.status} />
        </div>
        <div className="modal-info-row">
          <span>ML Risk Recommendation</span>
          <span className={`badge ${app.prediction === 'Approved' ? 'badge-green' : app.prediction === 'Rejected' ? 'badge-red' : 'badge-gray'}`}>
            {app.prediction || '—'}
          </span>
        </div>
        <div className="modal-info-row">
          <span>Credit Score</span>
          <b>{app.creditScore}</b>
        </div>
        <div className="modal-info-row">
          <span>Confidence</span>
          <b>{app.confidence != null ? `${(app.confidence * 100).toFixed(0)}%` : '—'}</b>
        </div>
      </div>

      <label className="modal-note-label">
        Mandatory Decision / Override Reason <span style={{ color: 'var(--danger)' }}>*</span>
        <textarea
          className="modal-note-input"
          placeholder="Document the underwriting reason for this decision (min 5 characters)…"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          required
        />
      </label>
    </ConfirmDialog>
  )
}

function MetricCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="metric-card" style={{ '--c': color }}>
      <div className="metric-top">
        <div className="metric-icon"><Icon size={18} /></div>
        <span className="metric-label">{label}</span>
      </div>
      <p className="metric-value">{value}</p>
      {sub && <p className="metric-sub">{sub}</p>}
    </div>
  )
}

function ApplicantAvatar({ name }) {
  const initials = name?.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2) || '?'
  const palette = ['#6366f1', '#10b981', '#f59e0b', '#06b6d4', '#ec4899', '#8b5cf6']
  const color = palette[(name?.charCodeAt(0) || 0) % palette.length] || '#6366f1'
  return (
    <div className="applicant-avatar" style={{ background: `${color}22`, color }}>
      {initials}
    </div>
  )
}

export default function AdminDashboard() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatus] = useState('')
  const [expandedRow, setExpanded] = useState(null)
  const [modal, setModal] = useState(null)

  const fetchAdminData = useCallback(async () => {
    const [dashRes, appsRes, modelInfo] = await Promise.all([
      api.get('/admin/dashboard'),
      api.get('/admin/applications'),
      fetchModelMetadata(),
    ])
    return {
      stats: dashRes.data?.data || null,
      apps: appsRes.data?.data || [],
      modelInfo,
    }
  }, [])

  const { data, loading, refreshing, error, reload } = useAsyncData(fetchAdminData, {
    stats: null,
    apps: [],
    modelInfo: null,
  })
  const stats = data?.stats || null
  const apps = data?.apps || []
  const modelInfo = data?.modelInfo || null

  const openOverride = (app, action, e) => {
    e.stopPropagation()
    setModal({ app, action })
  }

  const confirmOverride = async (note) => {
    try {
      await api.patch(`/admin/applications/${modal.app._id}/override`, {
        status: modal.action,
        adminNote: note,
      })
      toast.success('Decision saved and logged')
      setModal(null)
      reload(true)
    } catch (err) {
      toast.error(err.message || 'Override failed')
    }
  }

  const filtered = apps.filter((a) => {
    const q = search.toLowerCase()
    const matchQ = !q ||
      a.userId?.name?.toLowerCase().includes(q) ||
      a.userId?.email?.toLowerCase().includes(q) ||
      a._id.toLowerCase().includes(q) ||
      a.loanPurpose?.toLowerCase().includes(q)
    const matchS = !statusFilter || a.status === statusFilter
    return matchQ && matchS
  })

  const pendingCount = apps.filter((a) => ['pending', 'pending_review', 'under_review', 'info_requested'].includes(a.status)).length
  const approvedCount = apps.filter((a) => a.status === 'approved').length

  if (loading) {
    return (
      <div className="admin-page">
        <SkeletonCards count={4} />
        <div className="admin-card" style={{ marginTop: 16 }}>
          <SkeletonTable rows={5} cols={7} />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="admin-page">
        <ErrorState title="Admin Dashboard Unavailable" message={error} onRetry={() => reload(false)} />
      </div>
    )
  }

  return (
    <div className="admin-page">
      {modal && (
        <OverrideModal
          app={modal.app}
          action={modal.action}
          onConfirm={confirmOverride}
          onCancel={() => setModal(null)}
        />
      )}

      <div className="admin-header">
        <div>
          <div className="admin-eyebrow">
            <ShieldCheck size={12} />
            <span>Administration</span>
            <span className="pro-chip">UNDERWRITING</span>
          </div>
          <h1>Admin Dashboard</h1>
          <p className="admin-subtitle">Review applications, evaluate ML risk scores, and manage underwriting decisions</p>
        </div>
        <button
          type="button"
          className={`refresh-btn ${refreshing ? 'spinning' : ''}`}
          onClick={() => reload(true)}
          disabled={refreshing}
        >
          <RefreshCw size={15} />
          {refreshing ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      {stats && (
        <div className="metrics-grid">
          <MetricCard icon={Users} label="Total Users" value={stats.cards.totalUsers} sub="Registered accounts" color="#6366f1" />
          <MetricCard icon={FileText} label="Applications" value={stats.cards.totalApplications} sub={`${pendingCount} pending review`} color="#06b6d4" />
          <MetricCard icon={CheckCircle} label="Approved" value={stats.cards.approved} sub="Admin approved" color="#10b981" />
          <MetricCard icon={XCircle} label="Rejected" value={stats.cards.rejected} sub="Admin declined" color="#f43f5e" />
          <MetricCard
            icon={TrendingUp}
            label="Approval Rate"
            value={`${stats.cards.approvalRate}%`}
            sub={modelInfo?.best_model ? `Model: ${modelInfo.best_model}` : 'Live portfolio rate'}
            color="#f59e0b"
          />
        </div>
      )}

      <div className="system-bar">
        <div className="sys-item green">
          <span className="sys-dot" />
          <Cpu size={13} />
          <span>ML Engine</span>
          <b>{modelInfo?.best_model ? `${modelInfo.best_model} (${modelInfo.model_version || 'active'})` : 'Local Scikit-learn'}</b>
        </div>
        <div className="sys-item green"><span className="sys-dot" /><BarChart3 size={13} /><span>MongoDB</span><b>Connected</b></div>
        <div className="sys-item blue"><AlertCircle size={13} /><span>Pending Reviews</span><b>{pendingCount}</b></div>
        <div className="sys-item purple"><CheckCircle size={13} /><span>Approved</span><b>{approvedCount}</b></div>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <div>
            <h2>All Applications</h2>
            <p className="admin-card-sub">{filtered.length} of {apps.length} shown</p>
          </div>
          <div className="toolbar-row">
            <div className="search-wrap">
              <Search size={14} />
              <input
                id="admin-search"
                type="text"
                placeholder="Search name, email, purpose…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              id="admin-filter"
              value={statusFilter}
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
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th></th>
                <th>Applicant</th>
                <th>Loan Amount</th>
                <th>Purpose</th>
                <th>Credit Score</th>
                <th>Confidence</th>
                <th>Status</th>
                <th>ML Rec</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((app) => (
                <Fragment key={app._id}>
                  <tr className={expandedRow === app._id ? 'expanded' : ''}>
                    <td className="expand-td">
                      <button
                        type="button"
                        className="expand-btn"
                        onClick={() => setExpanded(expandedRow === app._id ? null : app._id)}
                        title="Toggle details"
                        aria-label="Toggle row details"
                      >
                        {expandedRow === app._id ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                      </button>
                    </td>

                    <td>
                      <div className="applicant-cell">
                        <ApplicantAvatar name={app.userId?.name} />
                        <div>
                          <p className="applicant-name">{app.userId?.name || '—'}</p>
                          <p className="applicant-email">{app.userId?.email || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="amount-cell">{formatINR(app.loanAmount)}</td>
                    <td>{app.loanPurpose}</td>
                    <td>
                      <span className={`credit-chip ${app.creditScore >= 750 ? 'good' : app.creditScore >= 600 ? 'fair' : 'poor'}`}>
                        {app.creditScore}
                      </span>
                    </td>
                    <td>
                      {app.confidence != null ? (
                        <div className="conf-mini-wrap">
                          <div className="conf-mini-bar">
                            <div
                              className="conf-mini-fill"
                              style={{
                                width: `${app.confidence * 100}%`,
                                background: app.confidence >= 0.7 ? 'var(--success)' : app.confidence >= 0.5 ? 'var(--warn)' : 'var(--danger)',
                              }}
                            />
                          </div>
                          <span>{(app.confidence * 100).toFixed(0)}%</span>
                        </div>
                      ) : <span className="text-dim">—</span>}
                    </td>
                    <td><StatusBadge status={app.status} /></td>
                    <td>
                      {app.prediction
                        ? <span className={app.prediction === 'Approved' ? 'badge badge-green' : 'badge badge-red'}>{app.prediction}</span>
                        : <span className="badge badge-gray">—</span>}
                    </td>
                    <td className="date-cell">{new Date(app.createdAt).toLocaleDateString('en-IN')}</td>
                    <td>
                      <div className="override-actions">
                        <Link to={`/admin/applications/${app._id}`} className="ovr-btn review" title="Open full review">
                          <ExternalLink size={13} />
                          <span>Review</span>
                        </Link>
                        <button
                          type="button"
                          className="ovr-btn approve"
                          title="Approve application"
                          onClick={(e) => openOverride(app, 'approved', e)}
                          disabled={app.status === 'approved'}
                        >
                          <CheckCircle size={13} />
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          className="ovr-btn reject"
                          title="Reject application"
                          onClick={(e) => openOverride(app, 'rejected', e)}
                          disabled={app.status === 'rejected'}
                        >
                          <XCircle size={13} />
                          <span>Reject</span>
                        </button>
                        <button
                          type="button"
                          className="ovr-btn review"
                          title="Request additional information"
                          onClick={(e) => openOverride(app, 'info_requested', e)}
                          disabled={app.status === 'info_requested'}
                        >
                          <Clock size={13} />
                          <span>Info</span>
                        </button>
                      </div>
                    </td>
                  </tr>

                  {expandedRow === app._id && (
                    <tr className="expand-row">
                      <td colSpan={10}>
                        <div className="expand-details">
                          <div className="expand-col">
                            <p className="expand-heading">Income &amp; Employment</p>
                            <p>Monthly Income: <b>{formatINR(app.income)}</b></p>
                            <p>Co-Applicant: <b>{formatINR(app.coApplicantIncome)}</b></p>
                            <p>Savings: <b>{formatINR(app.savings)}</b></p>
                            <p>Employment: <b>{app.employmentStatus}</b></p>
                            <p>Employer: <b>{app.employerCategory}</b></p>
                          </div>
                          <div className="expand-col">
                            <p className="expand-heading">Loan Details</p>
                            <p>Amount: <b>{formatINR(app.loanAmount)}</b></p>
                            <p>Term: <b>{app.loanTerm} months</b></p>
                            <p>DTI Ratio: <b>{app.dtiRatio != null ? `${(app.dtiRatio * 100).toFixed(1)}%` : '—'}</b></p>
                            <p>Existing Loans: <b>{app.existingLoans}</b></p>
                            <p>Collateral: <b>{formatINR(app.collateralValue)}</b></p>
                          </div>
                          <div className="expand-col">
                            <p className="expand-heading">ML Insights</p>
                            {app.reasons?.length > 0 && (
                              <>
                                <p style={{ fontSize: '0.72rem', color: 'var(--success)', marginBottom: 4 }}>Positive Factors</p>
                                <div className="expand-reasons positive">
                                  {app.reasons.map((r, i) => <span key={i}>{r}</span>)}
                                </div>
                              </>
                            )}
                            {app.riskFactors?.length > 0 && (
                              <>
                                <p style={{ fontSize: '0.72rem', color: 'var(--danger)', margin: '8px 0 4px' }}>Risk Factors</p>
                                <div className="expand-reasons risk">
                                  {app.riskFactors.map((r, i) => <span key={i}>{r}</span>)}
                                </div>
                              </>
                            )}
                            {app.adminNote && <p className="admin-note-text">Note: {app.adminNote}</p>}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={10} className="empty-row">
                    <Search size={22} />
                    <p>No applications match your filters</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {stats?.recentDecisions?.length > 0 && (
        <div className="admin-card" style={{ marginTop: 16 }}>
          <div className="admin-card-header">
            <div>
              <h2>Audit History</h2>
              <p className="admin-card-sub">Immutable record of administrative underwriting decisions</p>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Admin</th><th>Action</th><th>Transition</th><th>Reason</th><th>Timestamp</th><th></th></tr>
              </thead>
              <tbody>
                {stats.recentDecisions.map((log) => (
                  <tr key={log._id}>
                    <td className="applicant-name">{log.adminId?.name || 'Admin'}</td>
                    <td>
                      <span className={log.details?.wasOverride ? 'badge badge-yellow' : 'badge badge-blue'}>
                        {log.action}
                      </span>
                    </td>
                    <td>
                      {log.details?.previousStatus && log.details?.newStatus
                        ? `${log.details.previousStatus} → ${log.details.newStatus}`
                        : log.details?.newStatus || '—'}
                    </td>
                    <td style={{ maxWidth: 320 }}>{log.details?.adminNote || '—'}</td>
                    <td className="date-cell">{new Date(log.createdAt).toLocaleString('en-IN')}</td>
                    <td>
                      {log.targetId && (
                        <Link to={`/admin/applications/${log.targetId}`} className="table-link">
                          Inspect <ExternalLink size={12} />
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {stats?.recentUsers?.length > 0 && (
        <div className="admin-card" style={{ marginTop: 16 }}>
          <div className="admin-card-header">
            <div>
              <h2>Recent Users</h2>
              <p className="admin-card-sub">Newly registered accounts</p>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>User</th><th>Email</th><th>Role</th><th>Joined</th></tr>
              </thead>
              <tbody>
                {stats.recentUsers.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <div className="applicant-cell">
                        <ApplicantAvatar name={u.name} />
                        <span className="applicant-name">{u.name}</span>
                      </div>
                    </td>
                    <td className="applicant-email">{u.email}</td>
                    <td>
                      <span className={u.role === 'admin' ? 'badge badge-yellow' : 'badge badge-gray'}>
                        {u.role}
                      </span>
                    </td>
                    <td className="date-cell">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
