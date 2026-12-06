import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Download, ShieldAlert, ArrowLeft } from 'lucide-react'
import { formatINR, formatPercent, formatDateTime } from '@creditwise/shared-utils'
import { ENDPOINTS, CONSTRAINTS } from '@creditwise/api-contracts'
import api from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import StatusBadge from '../components/StatusBadge'
import ConfirmDialog from '../components/ConfirmDialog'
import ErrorState from '../components/ErrorState'
import { TableSkeleton } from '../components/Skeleton'

export default function UnderwritingDetailPage() {
  const { id } = useParams()
  const [targetStatus, setTargetStatus] = useState('')
  const [adminNote, setAdminNote] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const { data, loading, error, reload } = useAsyncData(async () => {
    const res = await api.get(ENDPOINTS.UNDERWRITING.DETAIL.replace(':id', id))
    return res.data?.data
  }, [id])

  const openDecisionDialog = (status) => {
    setTargetStatus(status)
    setDialogOpen(true)
  }

  const handleConfirmDecision = async () => {
    if (adminNote.trim().length < CONSTRAINTS.MIN_DECISION_REASON_LENGTH) {
      toast.error(`Decision reason must be at least ${CONSTRAINTS.MIN_DECISION_REASON_LENGTH} characters.`)
      return
    }
    setSubmitting(true)
    try {
      await api.patch(ENDPOINTS.UNDERWRITING.DECISION.replace(':id', id), {
        status: targetStatus,
        adminNote: adminNote.trim(),
      })
      toast.success(`Application updated to ${targetStatus} and audit logged`)
      setDialogOpen(false)
      setAdminNote('')
      reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDownload = async (doc) => {
    try {
      const res = await api.get(
        ENDPOINTS.UNDERWRITING.DOCUMENT_DOWNLOAD.replace(':id', id).replace(':docId', doc._id),
        { responseType: 'blob' },
      )
      const url = URL.createObjectURL(res.data)
      const a = document.createElement('a')
      a.href = url
      a.download = doc.originalName
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      toast.error(err.message)
    }
  }

  if (loading) return <TableSkeleton rows={7} />
  if (error || !data?.application) return <ErrorState title="Could not load underwriting dossier" message={error} onRetry={reload} />

  const app = data.application
  const decisionHistory = data.decisionHistory || []
  const importances = app.topFeatureImportances || data.predictionResult?.rawResponse?.top_feature_importances || []

  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <Link to="/underwriting" style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--cw-primary)', display: 'inline-flex', alignItems: 'center', gap: 5, marginBottom: 8 }}>
            <ArrowLeft size={14} /> Back to Queue
          </Link>
          <h1 className="cw-page-title">
            Underwriting Dossier #{app._id.slice(-8).toUpperCase()} &mdash; {app.userId?.name}
          </h1>
          <p className="cw-page-sub">{app.userId?.email} &middot; {app.loanPurpose} Loan &middot; {formatINR(app.loanAmount)} ({app.loanTerm}m)</p>
        </div>
        <StatusBadge status={app.status} />
      </div>

      {/* Decision Management Bar */}
      <section className="cw-card cw-row-between">
        <div>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Decision Management</h2>
          <p className="cw-page-sub">ML assessment is decision support only. Every decision requires a mandatory audit reason.</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="cw-btn cw-btn-success" onClick={() => openDecisionDialog('approved')}>Approve</button>
          <button type="button" className="cw-btn cw-btn-danger" onClick={() => openDecisionDialog('rejected')}>Reject</button>
          <button type="button" className="cw-btn cw-btn-primary" onClick={() => openDecisionDialog('info_requested')}>Request Info</button>
          <button type="button" className="cw-btn cw-btn-secondary" onClick={() => openDecisionDialog('under_review')}>Move to Under Review</button>
        </div>
      </section>

      <div className="cw-grid-2">
        <section className="cw-card">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)', marginBottom: 14 }}>Applicant Financial Profile</h2>
          <div className="cw-grid-2">
            <div className="cw-card-muted"><span className="cw-field-hint">Applicant Income</span><p className="cw-tabular" style={{ fontWeight: 700 }}>{formatINR(app.income)}/mo</p></div>
            <div className="cw-card-muted"><span className="cw-field-hint">Co-Applicant Income</span><p className="cw-tabular" style={{ fontWeight: 700 }}>{formatINR(app.coApplicantIncome)}/mo</p></div>
            <div className="cw-card-muted"><span className="cw-field-hint">Credit Score</span><p className="cw-tabular" style={{ fontWeight: 700 }}>{app.creditScore}</p></div>
            <div className="cw-card-muted"><span className="cw-field-hint">Authoritative DTI</span><p className="cw-tabular" style={{ fontWeight: 700 }}>{formatPercent(app.dtiRatio)}</p></div>
            <div className="cw-card-muted"><span className="cw-field-hint">Employment</span><p style={{ fontWeight: 700 }}>{app.employmentStatus} ({app.employerCategory})</p></div>
            <div className="cw-card-muted"><span className="cw-field-hint">Savings / Collateral</span><p className="cw-tabular" style={{ fontWeight: 700 }}>{formatINR(app.savings)} / {formatINR(app.collateralValue)}</p></div>
          </div>
          {app.applicantResponse && (
            <div className="cw-alert cw-alert-info" style={{ marginTop: 14 }}>
              <div>
                <p className="cw-label" style={{ color: 'var(--cw-info)' }}>Applicant Response</p>
                <p style={{ fontSize: '0.86rem' }}>{app.applicantResponse}</p>
              </div>
            </div>
          )}
        </section>

        <section className="cw-card">
          <div className="cw-row-between" style={{ marginBottom: 10 }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>ML Risk Decision Support</h2>
            {app.riskLevel && <StatusBadge status={app.riskLevel} />}
          </div>
          <p className="cw-page-sub" style={{ marginBottom: 14 }}>
            Prediction: <strong>{app.prediction || 'Unavailable'}</strong> &middot; Calibrated Confidence: <strong>{app.confidence ? formatPercent(app.confidence) : 'N/A'}</strong> &middot; Version: <strong>{app.modelVersion || 'N/A'}</strong>
          </p>

          {importances.length > 0 && (
            <div style={{ marginTop: 10 }}>
              <span className="cw-label">Top Model Feature Importances (Scikit-learn)</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                {importances.map((fi) => (
                  <div key={fi.feature} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.8rem' }}>
                    <span style={{ width: 150, flexShrink: 0, fontWeight: 500 }}>{fi.feature}</span>
                    <div style={{ flex: 1, height: 8, background: 'var(--cw-bg-subtle)', borderRadius: 999, overflow: 'hidden' }}>
                      <div style={{ width: `${Math.min(100, fi.importance * 220)}%`, height: '100%', background: 'var(--cw-primary)', borderRadius: 999 }} />
                    </div>
                    <span className="cw-mono">{(fi.importance * 100).toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {app.riskFactors?.length > 0 && (
            <div className="cw-card-muted" style={{ marginTop: 14, background: 'var(--cw-warn-bg)', borderColor: 'var(--cw-warn-border)' }}>
              <span className="cw-label" style={{ color: 'var(--cw-warn)' }}>Flagged Risk Signals</span>
              <ul style={{ paddingLeft: 18, marginTop: 4, fontSize: '0.82rem', color: 'var(--cw-warn)' }}>
                {app.riskFactors.map((rf) => <li key={rf}>{rf}</li>)}
              </ul>
            </div>
          )}
        </section>
      </div>

      {/* Supporting Documents */}
      <section className="cw-card">
        <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)', marginBottom: 12 }}>Uploaded Applicant Documents</h2>
        {(!app.documents || app.documents.length === 0) ? (
          <p className="cw-page-sub">No supporting files uploaded by applicant.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {app.documents.map((doc) => (
              <div key={doc._id} className="cw-card-muted cw-row-between">
                <div>
                  <p style={{ fontWeight: 600 }}>{doc.originalName}</p>
                  <p className="cw-field-hint">{doc.docType} &middot; {(doc.size / 1024).toFixed(1)} KB</p>
                </div>
                <button type="button" className="cw-btn cw-btn-secondary cw-btn-sm" onClick={() => handleDownload(doc)}>
                  <Download size={14} /> Download
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Audit Decision History Timeline */}
      <section className="cw-card">
        <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)', marginBottom: 14 }}>Immutable Decision History</h2>
        {decisionHistory.length === 0 ? (
          <p className="cw-page-sub">No prior underwriting decisions logged.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {decisionHistory.map((h) => (
              <div key={h._id} className="cw-timeline-row" style={{ position: 'relative', paddingLeft: 20, borderLeft: '2px solid var(--cw-border)' }}>
                <div className="cw-row-between" style={{ gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <strong style={{ fontSize: '0.88rem' }}>{h.adminId?.name || 'Admin'}</strong>
                    <span className="cw-mono cw-field-hint">{h.action}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <StatusBadge status={h.details?.newStatus} />
                    <span className="cw-field-hint">{formatDateTime(h.createdAt)}</span>
                  </div>
                </div>
                <p style={{ marginTop: 4, fontSize: '0.85rem', color: 'var(--cw-slate)' }}>
                  {h.details?.previousStatus || '—'} &rarr; {h.details?.newStatus || '—'} &middot; {h.details?.adminNote || '—'}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={dialogOpen}
        title={`Confirm Status Change → ${targetStatus}`}
        description="This action updates application status, notifies the applicant, and appends an immutable entry to the audit ledger."
        confirmLabel={submitting ? 'Recording...' : `Confirm ${targetStatus}`}
        confirmVariant={targetStatus === 'approved' ? 'success' : targetStatus === 'rejected' ? 'danger' : 'primary'}
        disabled={submitting || adminNote.trim().length < CONSTRAINTS.MIN_DECISION_REASON_LENGTH}
        onConfirm={handleConfirmDecision}
        onCancel={() => setDialogOpen(false)}
      >
        <div className="cw-field">
          <label htmlFor="decision-reason" className="cw-label">
            <ShieldAlert size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Mandatory Decision Reason (minimum 5 characters)
          </label>
          <textarea
            id="decision-reason"
            rows={3}
            className="cw-textarea"
            value={adminNote}
            onChange={(e) => setAdminNote(e.target.value)}
            placeholder="Document underwriting rationale for audit compliance..."
          />
          <span className="cw-field-hint">{adminNote.trim().length} / 500 characters</span>
        </div>
      </ConfirmDialog>
    </div>
  )
}
