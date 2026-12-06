import { useState, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Brain, FileText, ShieldCheck, Clock, Send } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAsyncData } from '../../../hooks/useAsyncData'
import api from '../../../services/api'
import { formatINR } from '../../../utils/format'
import StatusBadge from '../../../components/StatusBadge'
import ErrorState from '../../../components/ErrorState'
import { SkeletonCards, SkeletonBox } from '../../../components/Skeleton'
import './ResultPage.css'

function DetailRow({ label, value }) {
  return (
    <div className="detail-row">
      <span className="detail-label">{label}</span>
      <span className="detail-value">{value}</span>
    </div>
  )
}

export default function ApplicationDetailsPage() {
  const { id } = useParams()
  const [responseText, setResponseText] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fetchApplication = useCallback(async () => {
    const { data } = await api.get(`/loans/${id}`)
    return data?.data || null
  }, [id])

  const { data: app, loading, error, reload } = useAsyncData(fetchApplication, null)

  const handleInfoSubmit = async (e) => {
    e.preventDefault()
    if (responseText.trim().length < 5) {
      toast.error('Please enter at least 5 characters.')
      return
    }
    setSubmitting(true)
    try {
      await api.post(`/loans/${id}/respond`, { applicantResponse: responseText.trim() })
      toast.success('Additional information submitted for review.')
      setResponseText('')
      reload(true)
    } catch (err) {
      toast.error(err.message || 'Unable to submit response.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="result-page anim-in">
        <SkeletonBox width={160} height={22} style={{ marginBottom: 18 }} />
        <SkeletonCards count={2} />
      </div>
    )
  }

  if (error || !app) {
    return (
      <div className="result-page anim-in">
        <Link to="/history" className="back-link"><ArrowLeft size={15} /> Back to History</Link>
        <ErrorState title="Application Not Found" message={error || 'Application could not be loaded.'} onRetry={() => reload(false)} />
      </div>
    )
  }

  const canRespond = ['info_requested', 'under_review'].includes(app.status)

  return (
    <div className="result-page anim-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
        <Link to="/history" className="back-link" style={{ marginBottom: 0 }}>
          <ArrowLeft size={15} /> Back to History
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <StatusBadge status={app.status} />
          <Link to={`/result/${app._id}`} className="cw-btn cw-btn-primary" style={{ padding: '8px 14px', fontSize: '0.8rem' }}>
            <Brain size={14} /> View ML Risk Assessment
          </Link>
        </div>
      </div>

      {canRespond && (
        <div
          className="details-panel"
          style={{ marginBottom: 16, borderColor: 'rgba(6,182,212,.35)', background: 'rgba(6,182,212,.06)' }}
        >
          <h3 style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--heading)', marginBottom: 6 }}>
            Additional Information Requested
          </h3>
          {app.adminNote && (
            <p style={{ fontSize: '0.84rem', color: 'var(--text)', marginBottom: 12 }}>
              <strong>Admin Request:</strong> {app.adminNote}
            </p>
          )}
          <form onSubmit={handleInfoSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <textarea
              className="modal-note-input"
              rows={3}
              placeholder="Provide requested income clarification, collateral proof details, or underwriting notes…"
              value={responseText}
              onChange={(e) => setResponseText(e.target.value)}
              required
            />
            <div>
              <button type="submit" className="cw-btn cw-btn-primary" disabled={submitting}>
                {submitting ? <span className="btn-spinner" /> : <Send size={14} />}
                Submit Response
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="details-panel" style={{ marginBottom: 16 }}>
        <div className="details-panel-header">
          <FileText size={17} style={{ color: 'var(--brand-light)' }} />
          <h3>Application #{app._id.slice(-8).toUpperCase()}</h3>
        </div>

        <div className="details-section">
          <p className="details-heading">Workflow &amp; Decision Status</p>
          <DetailRow label="Current Status" value={app.status.replace(/_/g, ' ')} />
          <DetailRow label="ML Risk Assessment" value={app.riskLevel || app.prediction || 'Pending scoring'} />
          <DetailRow label="Submitted On" value={new Date(app.createdAt).toLocaleString('en-IN')} />
          <DetailRow label="Last Updated" value={new Date(app.updatedAt).toLocaleString('en-IN')} />
          {app.adminNote && <DetailRow label="Underwriting Note" value={app.adminNote} />}
          {app.applicantResponse && <DetailRow label="Applicant Response" value={app.applicantResponse} />}
        </div>

        <div className="details-section">
          <p className="details-heading">Financial &amp; Loan Summary</p>
          <DetailRow label="Loan Amount" value={formatINR(app.loanAmount)} />
          <DetailRow label="Loan Term" value={`${app.loanTerm} months`} />
          <DetailRow label="Purpose" value={app.loanPurpose} />
          <DetailRow label="Monthly Income" value={`${formatINR(app.income)}/mo`} />
          <DetailRow label="Co-Applicant Income" value={`${formatINR(app.coApplicantIncome)}/mo`} />
          <DetailRow label="Monthly Debt Obligations" value={`${formatINR(app.monthlyDebtObligations || 0)}/mo`} />
          <DetailRow label="Credit Score" value={app.creditScore} />
          <DetailRow label="Existing Loans" value={app.existingLoans} />
          <DetailRow label="Verified DTI Ratio" value={app.dtiRatio != null ? `${(app.dtiRatio * 100).toFixed(1)}%` : '—'} />
          <DetailRow label="Savings" value={formatINR(app.savings)} />
          <DetailRow label="Collateral Value" value={formatINR(app.collateralValue)} />
        </div>

        <div className="details-section">
          <p className="details-heading">Applicant Profile</p>
          <DetailRow label="Age" value={`${app.age} years`} />
          <DetailRow label="Employment Status" value={app.employmentStatus} />
          <DetailRow label="Employer Category" value={app.employerCategory} />
          <DetailRow label="Education Level" value={app.educationLevel} />
          <DetailRow label="Property Area" value={app.propertyArea} />
          <DetailRow label="Dependents" value={app.dependents} />
        </div>
      </div>

      <div style={{
        display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px',
        borderRadius: 'var(--radius)', background: 'var(--surface-1)', border: '1px solid var(--border)',
        fontSize: '0.82rem', color: 'var(--text-muted)',
      }}>
        {app.adminOverride ? <ShieldCheck size={16} color="var(--brand-light)" /> : <Clock size={16} color="var(--warn)" />}
        <span>
          {app.adminOverride
            ? 'Decision recorded by an underwriting administrator.'
            : 'ML predictions are decision-support assessments; final lending authority rests with underwriting review.'}
        </span>
      </div>
    </div>
  )
}
