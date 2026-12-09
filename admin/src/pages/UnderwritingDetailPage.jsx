import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Download, ShieldAlert, ArrowLeft, FileText, Cpu } from 'lucide-react'
import { formatINR, formatPercent, formatDateTime, calculateEstimatedEmi } from '../shared/utils'
import { ENDPOINTS, CONSTRAINTS } from '../shared/contracts'
import api from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import StatusBadge from '../components/StatusBadge'
import ConfirmDialog from '../components/ConfirmDialog'
import ErrorState from '../components/ErrorState'
import { TableSkeleton } from '../components/Skeleton'
import { Card, CardHeader } from '../components/Card'
import Button from '../components/Button'
import Timeline from '../components/Timeline'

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

  const historyItems = decisionHistory.map((h) => ({
    id: h._id,
    title: h.adminId?.name || 'Admin',
    tag: h.action,
    badge: h.details?.newStatus ? <StatusBadge status={h.details.newStatus} /> : null,
    timestamp: formatDateTime(h.createdAt),
    description: `${h.details?.previousStatus || '—'} → ${h.details?.newStatus || '—'} · ${h.details?.adminNote || '—'}`,
  }))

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

      {/* Decision Management Console (Human Underwriting Finality) */}
      <Card
        className="cw-row-between"
        style={{ borderLeft: '4px solid var(--cw-navy)', background: 'var(--cw-surface)' }}
      >
        <div>
          <span className="cw-badge cw-badge-neutral" style={{ marginBottom: 6 }}>Human Finality Control</span>
          <h2 className="cw-card-title">Decision Management</h2>
          <p className="cw-page-sub">ML assessment is decision support only. Every decision requires a mandatory audit reason.</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button variant="success" onClick={() => openDecisionDialog('approved')}>Approve</Button>
          <Button variant="danger" onClick={() => openDecisionDialog('rejected')}>Reject</Button>
          <Button variant="primary" onClick={() => openDecisionDialog('info_requested')}>Request Info</Button>
          <Button variant="secondary" onClick={() => openDecisionDialog('under_review')}>Move to Under Review</Button>
        </div>
      </Card>

      <div className="cw-grid-2">
        <Card>
          <CardHeader title="Applicant Financial Profile" subtitle="Verified underwriting figures" />
          <div className="cw-kv-grid">
            <div className="cw-kv-item"><span className="cw-kv-label">Applicant Income</span><span className="cw-kv-value">{formatINR(app.income)}/mo</span></div>
            <div className="cw-kv-item"><span className="cw-kv-label">Co-Applicant Income</span><span className="cw-kv-value">{formatINR(app.coApplicantIncome)}/mo</span></div>
            <div className="cw-kv-item"><span className="cw-kv-label">Credit Score</span><span className="cw-kv-value">{app.creditScore}</span></div>
            <div className="cw-kv-item">
              <span className="cw-kv-label">Authoritative DTI</span>
              <span className="cw-kv-value">{formatPercent(app.dtiRatio)}</span>
              <div className="cw-dti-gauge" style={{ marginTop: 6 }}>
                <div
                  className="cw-dti-fill"
                  style={{
                    width: `${Math.min(100, (app.dtiRatio || 0) * 100)}%`,
                    background: (app.dtiRatio || 0) <= 0.35 ? 'var(--cw-success-solid)' : 'var(--cw-warn-solid)',
                  }}
                />
                <span className="cw-dti-benchmark" title="35% DTI target benchmark" aria-hidden="true" />
              </div>
            </div>
            <div className="cw-kv-item"><span className="cw-kv-label">Employment</span><span className="cw-kv-value" style={{ fontSize: '0.88rem' }}>{app.employmentStatus} ({app.employerCategory})</span></div>
            <div className="cw-kv-item"><span className="cw-kv-label">Est. EMI / Collateral</span><span className="cw-kv-value" style={{ fontSize: '0.88rem' }}>{formatINR(calculateEstimatedEmi({ loanAmount: app.loanAmount, loanTerm: app.loanTerm }))}/mo &middot; {formatINR(app.collateralValue)}</span></div>
            <div className="cw-kv-item"><span className="cw-kv-label">Liquid Savings</span><span className="cw-kv-value">{formatINR(app.savings)}</span></div>
            <div className="cw-kv-item"><span className="cw-kv-label">Requested Principal</span><span className="cw-kv-value">{formatINR(app.loanAmount)} ({app.loanTerm}m)</span></div>
          </div>
          {app.applicantResponse && (
            <div className="cw-alert cw-alert-info" style={{ marginTop: 16 }}>
              <div>
                <p className="cw-label" style={{ color: 'var(--cw-info)' }}>Applicant Response</p>
                <p style={{ fontSize: '0.86rem', marginTop: 2 }}>{app.applicantResponse}</p>
              </div>
            </div>
          )}
        </Card>

        <Card style={{ borderTop: '3px solid var(--cw-primary)' }}>
          <CardHeader
            title="ML Risk Decision Support"
            subtitle={`Advisory Signal Only · Model Version ${app.modelVersion || 'N/A'}`}
            action={app.riskLevel ? <StatusBadge status={app.riskLevel} /> : <span className="cw-badge cw-badge-neutral"><Cpu size={12} /> Scoring</span>}
          />
          <div className="cw-kv-grid" style={{ marginBottom: 16 }}>
            <div className="cw-kv-item">
              <span className="cw-kv-label">Model Recommendation</span>
              <span className="cw-kv-value">{app.prediction || 'Unavailable'}</span>
            </div>
            <div className="cw-kv-item">
              <span className="cw-kv-label">Calibrated Confidence</span>
              <span className="cw-kv-value">
                {app.confidence ? formatPercent(app.confidence) : 'N/A'}
              </span>
            </div>
          </div>

          {importances.length > 0 && (
            <div>
              <span className="cw-label">Top Model Feature Importances (Scikit-learn)</span>
              <div style={{ marginTop: 8 }}>
                {importances.map((fi) => (
                  <div key={fi.feature} className="cw-feature-row">
                    <span style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--cw-secondary)' }}>{fi.feature}</span>
                    <div className="cw-feature-track">
                      <div className="cw-feature-fill" style={{ width: `${Math.min(100, fi.importance * 220)}%` }} />
                    </div>
                    <span className="cw-mono" style={{ fontSize: '0.78rem', textAlign: 'right' }}>{(fi.importance * 100).toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {app.riskFactors?.length > 0 && (
            <div className="cw-card-muted" style={{ marginTop: 16, background: 'var(--cw-warn-bg)', borderColor: 'var(--cw-warn-border)' }}>
              <span className="cw-label" style={{ color: 'var(--cw-warn)' }}>Flagged Risk Signals</span>
              <ul style={{ paddingLeft: 18, marginTop: 6, fontSize: '0.82rem', color: 'var(--cw-warn)' }}>
                {app.riskFactors.map((rf) => <li key={rf}>{rf}</li>)}
              </ul>
            </div>
          )}
        </Card>
      </div>

      <div className="cw-grid-2" style={{ alignItems: 'start' }}>
        <Card>
          <CardHeader title="Uploaded Applicant Documents" subtitle="Verified supporting documentation" />
          {(!app.documents || app.documents.length === 0) ? (
            <p className="cw-page-sub">No supporting files uploaded by applicant.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {app.documents.map((doc) => (
                <div key={doc._id} className="cw-card-muted cw-row-between">
                  <div className="cw-row-center">
                    <span className="cw-kpi-icon cw-kpi-icon-blue"><FileText size={15} /></span>
                    <div>
                      <p style={{ fontWeight: 600, color: 'var(--cw-heading)' }}>{doc.originalName}</p>
                      <p className="cw-field-hint">{doc.docType} &middot; {(doc.size / 1024).toFixed(1)} KB</p>
                    </div>
                  </div>
                  <button type="button" className="cw-btn cw-btn-secondary cw-btn-sm" onClick={() => handleDownload(doc)}>
                    <Download size={14} /> Download
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <CardHeader title="Immutable Decision History" subtitle="Append-only compliance ledger" />
          <Timeline items={historyItems} emptyMessage="No prior underwriting decisions logged." />
        </Card>
      </div>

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
