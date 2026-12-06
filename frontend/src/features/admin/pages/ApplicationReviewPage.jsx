import { useState, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft, CheckCircle, XCircle, Clock, MessageSquarePlus,
  Shield, Cpu, History, TrendingUp, TrendingDown,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useAsyncData } from '../../../hooks/useAsyncData'
import api from '../../../services/api'
import { formatINR } from '../../../utils/format'
import StatusBadge from '../../../components/StatusBadge'
import ErrorState from '../../../components/ErrorState'
import ConfirmDialog from '../../../components/ConfirmDialog'
import { SkeletonCards, SkeletonBox } from '../../../components/Skeleton'
import './ApplicationReviewPage.css'

const ACTIONS = [
  { key: 'approved', label: 'Approve Loan', color: 'var(--success)', icon: CheckCircle },
  { key: 'rejected', label: 'Reject Loan', color: 'var(--danger)', icon: XCircle },
  { key: 'info_requested', label: 'Request Additional Info', color: 'var(--warn)', icon: MessageSquarePlus },
]

export default function ApplicationReviewPage() {
  const { id } = useParams()
  const [selectedAction, setSelectedAction] = useState(null)
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fetchReviewData = useCallback(async () => {
    const [appRes, auditRes] = await Promise.all([
      api.get(`/loans/${id}`),
      api.get(`/admin/audit-logs?targetId=${id}`).catch(() => ({ data: { data: [] } })),
    ])
    return {
      app: appRes.data?.data || null,
      auditLogs: auditRes.data?.data || [],
    }
  }, [id])

  const { data, loading, error, reload } = useAsyncData(fetchReviewData, { app: null, auditLogs: [] })
  const app = data?.app || null
  const auditLogs = data?.auditLogs || []

  const openDecisionDialog = (actionKey) => {
    setReason('')
    setSelectedAction(actionKey)
  }

  const handleConfirmDecision = async () => {
    if (reason.trim().length < 5) {
      toast.error('Please enter a mandatory review reason (minimum 5 characters).')
      return
    }
    setSubmitting(true)
    try {
      await api.patch(`/admin/applications/${id}/override`, {
        status: selectedAction,
        adminNote: reason.trim(),
      })
      toast.success('Decision recorded and audit log updated.')
      setSelectedAction(null)
      reload(true)
    } catch (err) {
      toast.error(err.message || 'Failed to save decision.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="review-page">
        <SkeletonBox width={180} height={24} style={{ marginBottom: 18 }} />
        <SkeletonCards count={3} />
      </div>
    )
  }

  if (error || !app) {
    return (
      <div className="review-page">
        <Link to="/admin" className="back-link"><ArrowLeft size={15} /> Back to Admin Panel</Link>
        <ErrorState title="Review Unavailable" message={error || 'Application not found.'} onRetry={() => reload(false)} />
      </div>
    )
  }

  const activeActionMeta = ACTIONS.find((a) => a.key === selectedAction)

  return (
    <div className="review-page">
      <div className="review-top-bar">
        <Link to="/admin" className="back-link"><ArrowLeft size={15} /> Back to Admin Panel</Link>
        <StatusBadge status={app.status} />
      </div>

      <div className="review-header-card">
        <div>
          <p className="admin-eyebrow"><Shield size={12} /> Underwriting Review</p>
          <h1>{app.userId?.name || 'Applicant'} — {formatINR(app.loanAmount)}</h1>
          <p className="review-sub">
            {app.userId?.email} · {app.loanPurpose} · {app.loanTerm} months · Submitted {new Date(app.createdAt).toLocaleDateString('en-IN')}
          </p>
        </div>

        <div className="review-actions">
          {ACTIONS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              className={`ovr-btn ${key === 'approved' ? 'approve' : key === 'rejected' ? 'reject' : 'review'}`}
              onClick={() => openDecisionDialog(key)}
              disabled={app.status === key}
            >
              <Icon size={14} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="review-grid">
        <section className="review-card">
          <h2 className="review-card-title"><Cpu size={16} /> ML Risk Recommendation (Decision Support)</h2>
          <div className="review-ml-summary">
            <div>
              <span className="review-meta-label">ML Recommendation</span>
              <p className="review-meta-val">{app.prediction || 'Pending ML scoring'}</p>
            </div>
            <div>
              <span className="review-meta-label">Confidence</span>
              <p className="review-meta-val">{app.confidence != null ? `${(app.confidence * 100).toFixed(1)}%` : '—'}</p>
            </div>
            <div>
              <span className="review-meta-label">Verified DTI Ratio</span>
              <p className="review-meta-val">{app.dtiRatio != null ? `${(app.dtiRatio * 100).toFixed(1)}%` : '—'}</p>
            </div>
          </div>

          {app.reasons?.length > 0 && (
            <div className="xai-block positive" style={{ marginTop: 14 }}>
              <p className="xai-title"><TrendingUp size={14} /> Positive Indicators</p>
              <ul className="xai-list">{app.reasons.map((r, i) => <li key={i}>{r}</li>)}</ul>
            </div>
          )}

          {app.riskFactors?.length > 0 && (
            <div className="xai-block risk" style={{ marginTop: 12 }}>
              <p className="xai-title"><TrendingDown size={14} /> Risk Indicators</p>
              <ul className="xai-list">{app.riskFactors.map((r, i) => <li key={i}>{r}</li>)}</ul>
            </div>
          )}
        </section>

        <section className="review-card">
          <h2 className="review-card-title"><Clock size={16} /> Financial Profile &amp; Obligations</h2>
          <div className="review-kv-grid">
            <div><span>Applicant Income</span><b>{formatINR(app.income)}/mo</b></div>
            <div><span>Co-Applicant Income</span><b>{formatINR(app.coApplicantIncome)}/mo</b></div>
            <div><span>Monthly Debt Obligations</span><b>{formatINR(app.monthlyDebtObligations || 0)}/mo</b></div>
            <div><span>Savings</span><b>{formatINR(app.savings)}</b></div>
            <div><span>Collateral Value</span><b>{formatINR(app.collateralValue)}</b></div>
            <div><span>Credit Score</span><b>{app.creditScore}</b></div>
            <div><span>Existing Loans</span><b>{app.existingLoans}</b></div>
            <div><span>Employment</span><b>{app.employmentStatus} ({app.employerCategory})</b></div>
            <div><span>Property Area</span><b>{app.propertyArea}</b></div>
            <div><span>Education</span><b>{app.educationLevel}</b></div>
          </div>
          {app.adminNote && (
            <div className="review-note-banner">
              <strong>Latest Underwriting Note:</strong> {app.adminNote}
            </div>
          )}
          {app.applicantResponse && (
            <div className="review-note-banner" style={{ background: 'var(--info-bg)', borderColor: 'rgba(6,182,212,.3)', marginTop: 10 }}>
              <strong>Applicant Response:</strong> {app.applicantResponse}
            </div>
          )}
        </section>
      </div>

      <section className="review-card" style={{ marginTop: 16 }}>
        <h2 className="review-card-title"><History size={16} /> Decision &amp; Audit Trail</h2>
        {auditLogs.length === 0 ? (
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            No admin audit entries recorded for this application yet.
          </p>
        ) : (
          <div className="audit-list">
            {auditLogs.map((log) => (
              <div key={log._id} className="audit-item">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className="audit-action">{log.action}</span>
                  {log.details?.previousStatus && log.details?.newStatus && (
                    <span className="badge badge-gray">
                      {log.details.previousStatus} → {log.details.newStatus}
                    </span>
                  )}
                  {log.details?.wasOverride && (
                    <span className="badge badge-yellow">ML Override</span>
                  )}
                  <span className="audit-meta">
                    by {log.adminId?.name || 'Admin'} · {new Date(log.createdAt).toLocaleString('en-IN')}
                  </span>
                </div>
                {log.details?.adminNote && (
                  <p className="audit-note">{log.details.adminNote}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(selectedAction)}
        title={activeActionMeta?.label || 'Confirm Decision'}
        description={`You are updating application #${app._id.slice(-8).toUpperCase()}. A written reason is mandatory.`}
        confirmLabel={activeActionMeta?.label || 'Confirm'}
        variant={selectedAction === 'rejected' ? 'danger' : 'primary'}
        loading={submitting}
        disabled={reason.trim().length < 5}
        onConfirm={handleConfirmDecision}
        onCancel={() => setSelectedAction(null)}
      >
        <label className="modal-note-label" style={{ marginTop: 10 }}>
          Mandatory Underwriting Reason <span style={{ color: 'var(--danger)' }}>*</span>
          <textarea
            className="modal-note-input"
            placeholder="Document why you are approving, rejecting, or requesting additional info (min 5 chars)…"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            required
          />
        </label>
      </ConfirmDialog>
    </div>
  )
}
