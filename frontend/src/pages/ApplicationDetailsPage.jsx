import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ShieldCheck, FileUp, Send, Download, ArrowLeft, FileText } from 'lucide-react'
import { formatINR, formatPercent, formatDateTime } from '../shared/utils'
import { ENDPOINTS } from '../shared/contracts'
import api from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import StatusBadge from '../components/StatusBadge'
import ErrorState from '../components/ErrorState'
import { TableSkeleton } from '../components/Skeleton'
import { Card, CardHeader } from '../components/Card'
import Button from '../components/Button'
import Timeline from '../components/Timeline'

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
  const timelineEvents = [
    {
      id: 'submitted',
      title: 'Application Submitted & DTI Scored',
      tag: `#${code}`,
      description: `Server verified DTI at ${formatPercent(app.dtiRatio)} for ${app.loanPurpose} request.`,
      timestamp: formatDateTime(app.createdAt),
    },
    ...(app.applicantResponse ? [{
      id: 'response',
      title: 'Borrower Clarification Submitted',
      description: app.applicantResponse,
      timestamp: formatDateTime(app.updatedAt),
    }] : []),
    ...(app.adminNote ? [{
      id: 'underwriter',
      title: 'Underwriting Note Recorded',
      badge: <StatusBadge status={app.status} />,
      description: 'Specialist review guidance logged on this application (see Underwriter Note above).',
      timestamp: formatDateTime(app.updatedAt),
    }] : []),
  ]

  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <Link to="/history" style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--cw-primary)', display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <ArrowLeft size={14} /> Back to Application History
          </Link>
          <p className="cw-mono cw-field-hint">Reference #{code}</p>
          <h1 className="cw-page-title">{app.loanPurpose} Loan &mdash; {formatINR(app.loanAmount)}</h1>
          <p className="cw-page-sub">Submitted {formatDateTime(app.createdAt)} &middot; Term: {app.loanTerm} months</p>
        </div>
        <div className="cw-row-center">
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
        <Card>
          <div className="cw-row-between" style={{ marginBottom: 8 }}>
            <span className="cw-badge cw-badge-neutral">Underwriter Note</span>
            <StatusBadge status={app.status} />
          </div>
          <p style={{ color: 'var(--cw-heading)', fontWeight: 500, fontSize: '0.95rem' }}>{app.adminNote}</p>
        </Card>
      )}

      {(app.status === 'info_requested' || app.status === 'under_review') && (
        <form onSubmit={handleRespond} className="cw-card">
          <CardHeader
            title="Submit Information to Underwriter"
            subtitle="Provide clarifications or context requested for your application."
          />
          <textarea
            rows={3}
            className="cw-textarea"
            value={responseText}
            onChange={(e) => setResponseText(e.target.value)}
            placeholder="Describe any additional income details, clarifications, or attached documents..."
            required
          />
          <div style={{ marginTop: 12 }}>
            <Button type="submit" loading={sending}>
              <Send size={15} /> {sending ? 'Submitting...' : 'Send Response'}
            </Button>
          </div>
        </form>
      )}

      <div className="cw-grid-2">
        <Card>
          <CardHeader title="Financial Profile" subtitle="Verified applicant parameters" />
          <div className="cw-kv-grid">
            <div className="cw-kv-item"><span className="cw-kv-label">Applicant Income</span><span className="cw-kv-value">{formatINR(app.income)}/mo</span></div>
            <div className="cw-kv-item"><span className="cw-kv-label">Co-Applicant Income</span><span className="cw-kv-value">{formatINR(app.coApplicantIncome)}/mo</span></div>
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
                <span className="cw-dti-benchmark" aria-hidden="true" />
              </div>
            </div>
            <div className="cw-kv-item"><span className="cw-kv-label">Credit Score</span><span className="cw-kv-value">{app.creditScore}</span></div>
            <div className="cw-kv-item"><span className="cw-kv-label">Savings</span><span className="cw-kv-value">{formatINR(app.savings)}</span></div>
            <div className="cw-kv-item"><span className="cw-kv-label">Collateral</span><span className="cw-kv-value">{formatINR(app.collateralValue)}</span></div>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Decision-Support Summary"
            subtitle={`Assessment Status: ${app.mlStatus || 'Completed'}`}
            action={app.riskLevel ? <StatusBadge status={app.riskLevel} /> : null}
          />
          <p className="cw-field-hint">
            Risk Band: <strong style={{ color: 'var(--cw-heading)' }}>{app.riskLevel || 'Pending Assessment'}</strong>
          </p>
          {app.reasons?.length > 0 && (
            <div className="cw-card-muted" style={{ marginTop: 14, background: 'var(--cw-success-bg)', borderColor: 'var(--cw-success-border)' }}>
              <p className="cw-label" style={{ color: 'var(--cw-success)' }}>Positive Factors</p>
              <ul style={{ paddingLeft: 18, marginTop: 6, fontSize: '0.85rem', color: 'var(--cw-success)' }}>
                {app.reasons.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </div>
          )}
          {app.riskFactors?.length > 0 && (
            <div className="cw-card-muted" style={{ marginTop: 12, background: 'var(--cw-warn-bg)', borderColor: 'var(--cw-warn-border)' }}>
              <p className="cw-label" style={{ color: 'var(--cw-warn)' }}>Areas Reviewed by Underwriting</p>
              <ul style={{ paddingLeft: 18, marginTop: 6, fontSize: '0.85rem', color: 'var(--cw-warn)' }}>
                {app.riskFactors.map((rf) => <li key={rf}>{rf}</li>)}
              </ul>
            </div>
          )}
        </Card>
      </div>

      <div className="cw-grid-2" style={{ alignItems: 'start' }}>
        <Card>
          <CardHeader title="Application Progress Timeline" subtitle="Key milestones and updates" />
          <Timeline items={timelineEvents} />
        </Card>

        <Card>
          <CardHeader
            title="Submitted Documents"
            subtitle="Private verification files"
            action={<Link to={`/documents?appId=${app._id}`} className="cw-btn cw-btn-secondary cw-btn-sm">Upload New</Link>}
          />
          {(!app.documents || app.documents.length === 0) ? (
            <p className="cw-page-sub">No supporting documents attached yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {app.documents.map((doc) => (
                <div key={doc._id} className="cw-card-muted cw-row-between">
                  <div className="cw-row-center">
                    <span className="cw-kpi-icon cw-kpi-icon-blue"><FileText size={15} /></span>
                    <div>
                      <p style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--cw-heading)' }}>{doc.originalName}</p>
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
      </div>
    </div>
  )
}
