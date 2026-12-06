import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { FileText, CheckCircle, XCircle, Clock, Brain, Plus, ArrowRight, Cpu, Zap } from 'lucide-react'
import { useAuth } from '../../../hooks/useAuth'
import { useAsyncData } from '../../../hooks/useAsyncData'
import api from '../../../services/api'
import { fetchModelMetadata } from '../../../services/mlMetadata'
import { formatINR } from '../../../utils/format'
import StatusBadge from '../../../components/StatusBadge'
import ErrorState from '../../../components/ErrorState'
import { SkeletonCards, SkeletonTable } from '../../../components/Skeleton'
import './HomePage.css'

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="stat-card" style={{ '--glow': color }}>
      <div className="stat-icon" style={{ background: `${color}1a`, color }}>
        <Icon size={20} />
      </div>
      <div>
        <p className="stat-value">{value}</p>
        <p className="stat-label">{label}</p>
      </div>
    </div>
  )
}

function MetricPill({ label, value, color }) {
  return (
    <div className="metric-pill">
      <span className="metric-pill-label">{label}</span>
      <span className="metric-pill-value" style={{ color }}>{value}%</span>
    </div>
  )
}

export default function HomePage() {
  const { user } = useAuth()
  const fetchDashboard = useCallback(async () => {
    const [appsRes, modelInfo] = await Promise.all([
      api.get('/loans/my-applications'),
      fetchModelMetadata(),
    ])
    return { apps: appsRes.data?.data || [], modelInfo }
  }, [])

  const { data, loading, error, reload } = useAsyncData(fetchDashboard, { apps: [], modelInfo: null })
  const apps = data?.apps || []
  const modelInfo = data?.modelInfo || null

  const total = apps.length
  const approved = apps.filter((a) => a.status === 'approved').length
  const rejected = apps.filter((a) => a.status === 'rejected').length
  const pending = apps.filter((a) => ['pending', 'pending_review', 'under_review', 'info_requested'].includes(a.status)).length
  const recent = apps.slice(0, 5)

  const modelEntries = modelInfo?.all_results
    ? Object.entries(modelInfo.all_results).map(([name, m]) => ({
        name,
        accuracy: Number(((m.accuracy || 0) * 100).toFixed(2)),
        precision: Number(((m.precision || 0) * 100).toFixed(2)),
        recall: Number(((m.recall || 0) * 100).toFixed(2)),
        f1: Number(((m.f1_score || 0) * 100).toFixed(2)),
        active: name === modelInfo.best_model,
      }))
    : []

  return (
    <div className="home-page">
      <div className="welcome-banner">
        <div className="welcome-left">
          <p className="welcome-eyebrow"><Cpu size={12} /> Applicant Dashboard</p>
          <h1>Welcome back, {user?.name?.split(' ')[0]}!</h1>
          <p className="welcome-sub">
            Submit loan applications, review ML credit risk assessments, and track underwriting status.
          </p>
        </div>
        <Link to="/apply" className="apply-cta">
          <Plus size={16} /> Apply for Loan
        </Link>
      </div>

      {loading ? (
        <div style={{ marginBottom: 20 }}>
          <SkeletonCards count={4} />
        </div>
      ) : (
        <div className="stats-grid">
          <StatCard icon={FileText} label="Total Applications" value={total} color="#6366f1" />
          <StatCard icon={CheckCircle} label="Approved" value={approved} color="#10b981" />
          <StatCard icon={XCircle} label="Rejected" value={rejected} color="#f43f5e" />
          <StatCard icon={Clock} label="Pending Review" value={pending} color="#f59e0b" />
        </div>
      )}

      <div className="ml-models-section">
        <div className="ml-models-header">
          <div className="ml-models-title-wrap">
            <Brain size={16} style={{ color: 'var(--brand-light)' }} />
            <span className="ml-models-title">Local Scikit-Learn Risk Engine Telemetry</span>
            <span className="ml-models-badge">
              {modelInfo?.model_version ? `Version ${modelInfo.model_version}` : 'Live Metadata'}
            </span>
          </div>
          <p className="ml-models-sub">
            ML predictions provide decision-support risk scoring; final lending decisions are made by CreditWise administrators.
          </p>
        </div>

        {modelEntries.length > 0 ? (
          <div className="ml-models-grid">
            {modelEntries.map((m) => (
              <div
                key={m.name}
                className={`ml-model-card ${m.active ? 'active' : ''}`}
                style={{ '--mc': m.active ? '#6366f1' : '#06b6d4' }}
              >
                <div className="ml-card-top">
                  <div className="ml-card-icon" style={{ background: 'rgba(99,102,241,0.16)', color: 'var(--brand-light)' }}>
                    <Brain size={16} />
                  </div>
                  <div className="ml-card-name-wrap">
                    <span className="ml-card-name">{m.name}</span>
                    {m.active && (
                      <span className="ml-active-tag">
                        <Zap size={10} /> Active
                      </span>
                    )}
                  </div>
                </div>
                <div className="ml-accuracy-row">
                  <span className="ml-accuracy-label">Accuracy</span>
                  <span className="ml-accuracy-val" style={{ color: m.active ? '#6366f1' : '#06b6d4' }}>
                    {m.accuracy}%
                  </span>
                </div>
                <div className="ml-bar-track">
                  <div
                    className="ml-bar-fill"
                    style={{ width: `${m.accuracy}%`, background: m.active ? '#6366f1' : '#06b6d4' }}
                  />
                </div>
                <div className="ml-pills">
                  <MetricPill label="Precision" value={m.precision} color="var(--text)" />
                  <MetricPill label="Recall" value={m.recall} color="var(--text)" />
                  <MetricPill label="F1 Score" value={m.f1} color="var(--text)" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="ml-pipeline-note" style={{ borderTop: 'none', paddingTop: 4 }}>
            Live model evaluation metrics are served dynamically from the ML service once connected.
          </p>
        )}
      </div>

      <div className="section-card">
        <div className="section-card-header">
          <h2>Recent Applications</h2>
          <Link to="/history" className="view-all-link">View all <ArrowRight size={13} /></Link>
        </div>

        {loading ? (
          <SkeletonTable rows={4} cols={6} />
        ) : error ? (
          <div style={{ padding: 20 }}>
            <ErrorState title="Could not load applications" message={error} onRetry={() => reload(false)} />
          </div>
        ) : recent.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><Brain size={32} /></div>
            <p className="empty-title">No applications yet</p>
            <p className="empty-sub">Submit your first loan application to receive a calibrated credit risk assessment.</p>
            <Link to="/apply" className="apply-cta small">
              <Plus size={14} /> Get Started
            </Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Loan Amount</th>
                  <th>Purpose</th>
                  <th>Status</th>
                  <th>ML Confidence</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {recent.map((app) => (
                  <tr key={app._id}>
                    <td>{new Date(app.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="amount-cell">{formatINR(app.loanAmount)}</td>
                    <td>{app.loanPurpose}</td>
                    <td><StatusBadge status={app.status} /></td>
                    <td>
                      {app.confidence != null ? (
                        <div className="conf-mini">
                          <div className="conf-mini-bar">
                            <div
                              className="conf-mini-fill"
                              style={{
                                width: `${app.confidence * 100}%`,
                                background: app.confidence >= 0.7 ? 'var(--success)' : 'var(--warn)',
                              }}
                            />
                          </div>
                          <span>{(app.confidence * 100).toFixed(0)}%</span>
                        </div>
                      ) : '—'}
                    </td>
                    <td>
                      <Link to={`/result/${app._id}`} className="table-link">
                        Risk &amp; Details <ArrowRight size={12} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
