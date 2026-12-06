import { useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  CheckCircle2, XCircle, Clock, TrendingUp, TrendingDown,
  ArrowLeft, Cpu, Brain, Shield, FileText,
} from 'lucide-react'
import { useAsyncData } from '../../../hooks/useAsyncData'
import api from '../../../services/api'
import { fetchModelMetadata } from '../../../services/mlMetadata'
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

function ConfidenceRing({ value }) {
  const pct = Math.round((value || 0) * 100)
  const r = 54
  const circ = 2 * Math.PI * r
  const offset = circ - (pct / 100) * circ
  const color = pct >= 75 ? '#10b981' : pct >= 55 ? '#f59e0b' : '#f43f5e'
  return (
    <div className="conf-ring-wrap">
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle cx="70" cy="70" r={r} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="10" />
        <circle
          cx="70" cy="70" r={r} fill="none"
          stroke={color} strokeWidth="10"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 70 70)"
          style={{ transition: 'stroke-dashoffset 1.2s ease, stroke .4s' }}
        />
        <text x="70" y="64" textAnchor="middle" fill={color} fontSize="22" fontWeight="800" fontFamily="Inter">
          {pct}%
        </text>
        <text x="70" y="82" textAnchor="middle" fill="rgba(255,255,255,.45)" fontSize="11" fontFamily="Inter">
          confidence
        </text>
      </svg>
    </div>
  )
}

export default function ResultPage() {
  const { id } = useParams()
  const fetchResult = useCallback(async () => {
    const [appRes, modelInfo] = await Promise.all([
      api.get(`/loans/${id}`),
      fetchModelMetadata(),
    ])
    return { app: appRes.data?.data || null, modelInfo }
  }, [id])

  const { data, loading, error, reload } = useAsyncData(fetchResult, { app: null, modelInfo: null })
  const app = data?.app || null
  const modelInfo = data?.modelInfo || null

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
        <ErrorState title="Result Unavailable" message={error || 'Application not found.'} onRetry={() => reload(false)} />
      </div>
    )
  }

  const status = app.status
  const isApproved = status === 'approved'
  const isRejected = status === 'rejected'
  const DecisionIcon = isApproved ? CheckCircle2 : isRejected ? XCircle : Clock

  return (
    <div className="result-page anim-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
        <Link to="/history" className="back-link" style={{ marginBottom: 0 }}>
          <ArrowLeft size={15} /> Back to History
        </Link>
        <Link to={`/applications/${app._id}`} className="cw-btn cw-btn-secondary" style={{ padding: '8px 14px', fontSize: '0.8rem' }}>
          <FileText size={14} /> Full Application Details
        </Link>
      </div>

      <div className="result-grid">
        <div className="result-left">
          <div className={`decision-card ${isApproved ? 'approved' : isRejected ? 'rejected' : 'pending'}`}>
            <div className="dec-header">
              <div className="dec-icon-wrap">
                <DecisionIcon size={32} strokeWidth={1.8} />
              </div>
              <div>
                <p className="dec-eyebrow"><Cpu size={12} /> Application Status &amp; ML Assessment</p>
                <h2 className="dec-title">
                  {isApproved ? 'Application Approved' : isRejected ? 'Application Rejected' : 'Pending Underwriting Review'}
                </h2>
                <div style={{ marginTop: 6, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <StatusBadge status={app.status} />
                  {app.riskLevel && (
                    <span className="badge badge-blue">{app.riskLevel}</span>
                  )}
                  {app.prediction && (
                    <span className="badge badge-gray">ML Rec: {app.prediction}</span>
                  )}
                </div>
                {modelInfo?.best_model && (
                  <p className="dec-model-tag">
                    Model: {modelInfo.best_model}{app.modelVersion || modelInfo.model_version ? ` · v${app.modelVersion || modelInfo.model_version}` : ''}
                  </p>
                )}
              </div>
            </div>

            {app.confidence != null && <ConfidenceRing value={app.confidence} />}

            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
              ML risk predictions are decision-support assessments only and do not constitute an automated lending decision.
            </p>

            {app.reasons?.length > 0 && (
              <div className="xai-block positive">
                <p className="xai-title"><TrendingUp size={14} /> Positive Factors</p>
                <ul className="xai-list">
                  {app.reasons.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </div>
            )}

            {app.riskFactors?.length > 0 && (
              <div className="xai-block risk">
                <p className="xai-title"><TrendingDown size={14} /> Risk Factors</p>
                <ul className="xai-list">
                  {app.riskFactors.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </div>
            )}
          </div>

          <div className="ml-showcase">
            <div className="ml-showcase-header">
              <Brain size={16} style={{ color: 'var(--brand-light)' }} />
              <span>Model Telemetry</span>
              <span className="ml-showcase-badge">{modelInfo?.model_version || 'Local Scikit-learn'}</span>
            </div>
            {modelInfo?.metrics ? (
              <div className="ml-model-metrics" style={{ marginBottom: 0 }}>
                <div className="ml-metric">
                  <span className="ml-metric-val">{(modelInfo.metrics.f1_score * 100).toFixed(1)}%</span>
                  <span className="ml-metric-key">F1 Score</span>
                </div>
                {modelInfo.metrics.roc_auc != null && (
                  <div className="ml-metric">
                    <span className="ml-metric-val">{(modelInfo.metrics.roc_auc * 100).toFixed(1)}%</span>
                    <span className="ml-metric-key">ROC-AUC</span>
                  </div>
                )}
              </div>
            ) : (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Model performance metrics load dynamically from `/model-info` when connected.
              </p>
            )}
          </div>
        </div>

        <div className="details-panel">
          <div className="details-panel-header">
            <Shield size={16} style={{ color: 'var(--brand-light)' }} />
            <h3>Application Summary</h3>
          </div>

          <div className="details-section">
            <p className="details-heading">Financial Profile</p>
            <DetailRow label="Monthly Income" value={`${formatINR(app.income)}/mo`} />
            <DetailRow label="Co-Applicant" value={`${formatINR(app.coApplicantIncome)}/mo`} />
            <DetailRow label="Savings" value={formatINR(app.savings)} />
            <DetailRow label="Collateral" value={formatINR(app.collateralValue)} />
            <DetailRow label="Credit Score" value={app.creditScore} />
            <DetailRow label="Existing Loans" value={app.existingLoans} />
            <DetailRow label="DTI Ratio" value={app.dtiRatio != null ? `${(app.dtiRatio * 100).toFixed(1)}%` : '—'} />
          </div>

          <div className="details-section">
            <p className="details-heading">Loan Details</p>
            <DetailRow label="Amount" value={formatINR(app.loanAmount)} />
            <DetailRow label="Term" value={`${app.loanTerm} months`} />
            <DetailRow label="Purpose" value={app.loanPurpose} />
            <DetailRow label="Employment" value={`${app.employmentStatus} (${app.employerCategory})`} />
            <DetailRow label="Applied" value={new Date(app.createdAt).toLocaleDateString('en-IN')} />
            {app.adminOverride && <DetailRow label="Review" value="Admin Reviewed" />}
            {app.adminNote && <DetailRow label="Admin Note" value={app.adminNote} />}
          </div>
        </div>
      </div>
    </div>
  )
}
