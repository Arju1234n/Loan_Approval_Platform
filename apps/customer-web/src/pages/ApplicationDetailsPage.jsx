import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ShieldCheck, FileUp, Send, Download, ArrowLeft } from 'lucide-react'
import { formatINR, formatPercent, formatDateTime } from '@creditwise/shared-utils'
import { ENDPOINTS } from '@creditwise/api-contracts'
import api from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import StatusBadge from '../components/StatusBadge'
import ErrorState from '../components/ErrorState'
import { TableSkeleton } from '../components/Skeleton'

export default function ApplicationDetailsPage() {
  const { id } = useParams()
  const [responseText, setResponseText] = useState('')
  const [sending, setSending] = useState(false)

  const { data: app, loading, error, reload } = useAsyncData(async () => {
    const res = await api.get(ENDPOINTS.APPLICATIONS.DETAIL.replace(':id', id))
    return res.data?.data
  }, [id])

  const handleRespond = async (e) => {
    e.preventDefault()
    if (responseText.trim().length < 5) {
      toast.error('Please enter at least 5 characters.')
      return
    }
    setSending(true)
    try {
      await api.post(ENDPOINTS.APPLICATIONS.RESPOND.replace(':id', id), {
        applicantResponse: responseText.trim(),
      })
      toast.success('Response submitted to underwriting team')
      setResponseText('')
      reload()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSending(false)
    }
  }

  const handleDownload = async (doc) => {
    try {
      const res = await api.get(`${ENDPOINTS.APPLICATIONS.DOCUMENTS.replace(':id', id)}/${doc._id}`, {
        responseType: 'blob',
      })
      const blobUrl = URL.createObjectURL(res.data)
      const link = document.createElement('a')
      link.href = blobUrl
      link.download = doc.originalName
      link.click()
      URL.revokeObjectURL(blobUrl)
    } catch (err) {
      toast.error(err.message)
    }
  }

  if (loading) return <TableSkeleton rows={6} />
  if (error || !app) return <ErrorState title="Could not load application" message={error} onRetry={reload} />

  const code = String(app._id || '').slice(-8).toUpperCase()

  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <Link to="/history" style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--cw-primary)', display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <ArrowLeft size={14} /> Back to Application History
          </Link>
          <p className="cw-mono cw-field-hint">Application #{code}</p>
          <h1 className="cw-page-title">{app.loanPurpose} Loan &mdash; {formatINR(app.loanAmount)}</h1>
          <p className="cw-page-sub">Submitted {formatDateTime(app.createdAt)} &middot; Term: {app.loanTerm} months</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <StatusBadge status={app.status} />
          <Link to={`/documents?appId=${app._id}`} className="cw-btn cw-btn-secondary cw-btn-sm">
            <FileUp size={15} /> Attach Document
          </Link>
        </div>
      </div>

      <div className="cw-alert cw-alert-info">
        <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <span>
          <strong>Underwriting Transparency:</strong> Risk assessment insights support our human lending specialists and never automatically finalize your loan outcome.
        </span>
      </div>

      {app.adminNote && (
        <div className="cw-card">
          <span className="cw-badge cw-badge-neutral" style={{ marginBottom: 8 }}>Underwriter Note</span>
          <p style={{ color: 'var(--cw-heading)', fontWeight: 500 }}>{app.adminNote}</p>
        </div>
      )}

      {(app.status === 'info_requested' || app.status === 'under_review') && (
        <form onSubmit={handleRespond} className="cw-card">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Submit Information to Underwriter</h2>
          <p className="cw-page-sub" style={{ marginBottom: 12 }}>
            Provide clarifications or context requested for your application.
          </p>
          <textarea
            rows={3}
            className="cw-textarea"
            value={responseText}
            onChange={(e) => setResponseText(e.target.value)}
            placeholder="Describe any additional income details, clarifications, or attached documents..."
            required
          />
          <button type="submit" className="cw-btn cw-btn-primary" style={{ marginTop: 12 }} disabled={sending}>
            <Send size={15} /> {sending ? 'Submitting...' : 'Send Response'}
          </button>
        </form>
      )}

      <div className="cw-grid-2">
        <section className="cw-card">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)', marginBottom: 16 }}>Financial Profile</h2>
          <div className="cw-grid-2">
            <div className="cw-card-muted"><span className="cw-field-hint">Applicant Income</span><p className="cw-tabular" style={{ fontWeight: 700, marginTop: 2 }}>{formatINR(app.income)}/mo</p></div>
            <div className="cw-card-muted"><span className="cw-field-hint">Co-Applicant Income</span><p className="cw-tabular" style={{ fontWeight: 700, marginTop: 2 }}>{formatINR(app.coApplicantIncome)}/mo</p></div>
            <div className="cw-card-muted"><span className="cw-field-hint">Authoritative DTI</span><p className="cw-tabular" style={{ fontWeight: 700, marginTop: 2 }}>{formatPercent(app.dtiRatio)}</p></div>
            <div className="cw-card-muted"><span className="cw-field-hint">Credit Score</span><p className="cw-tabular" style={{ fontWeight: 700, marginTop: 2 }}>{app.creditScore}</p></div>
            <div className="cw-card-muted"><span className="cw-field-hint">Savings</span><p className="cw-tabular" style={{ fontWeight: 700, marginTop: 2 }}>{formatINR(app.savings)}</p></div>
            <div className="cw-card-muted"><span className="cw-field-hint">Collateral</span><p className="cw-tabular" style={{ fontWeight: 700, marginTop: 2 }}>{formatINR(app.collateralValue)}</p></div>
          </div>
        </section>

        <section className="cw-card">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)', marginBottom: 14 }}>Decision-Support Summary</h2>
          <p className="cw-field-hint">
            Risk Band: <strong>{app.riskLevel || 'Pending Assessment'}</strong> &middot; Assessment Status: <strong>{app.mlStatus}</strong>
          </p>
          {app.reasons?.length > 0 && (
            <div className="cw-card-muted" style={{ marginTop: 14, background: 'var(--cw-success-bg)', borderColor: 'var(--cw-success-border)' }}>
              <p className="cw-label" style={{ color: 'var(--cw-success)' }}>Positive Factors</p>
              <ul style={{ paddingLeft: 18, marginTop: 4, fontSize: '0.85rem', color: 'var(--cw-success)' }}>
                {app.reasons.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </div>
          )}
          {app.riskFactors?.length > 0 && (
            <div className="cw-card-muted" style={{ marginTop: 12, background: 'var(--cw-warn-bg)', borderColor: 'var(--cw-warn-border)' }}>
              <p className="cw-label" style={{ color: 'var(--cw-warn)' }}>Areas Reviewed by Underwriting</p>
              <ul style={{ paddingLeft: 18, marginTop: 4, fontSize: '0.85rem', color: 'var(--cw-warn)' }}>
                {app.riskFactors.map((rf) => <li key={rf}>{rf}</li>)}
              </ul>
            </div>
          )}
        </section>
      </div>

      <section className="cw-card">
        <div className="cw-row-between" style={{ marginBottom: 14 }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Submitted Documents</h2>
          <Link to={`/documents?appId=${app._id}`} className="cw-btn cw-btn-secondary cw-btn-sm">Upload New</Link>
        </div>
        {(!app.documents || app.documents.length === 0) ? (
          <p className="cw-page-sub">No supporting documents attached yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {app.documents.map((doc) => (
              <div key={doc._id} className="cw-card-muted cw-row-between">
                <div>
                  <p style={{ fontWeight: 600, fontSize: '0.88rem' }}>{doc.originalName}</p>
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
    </div>
  )
}
