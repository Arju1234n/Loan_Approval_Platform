import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import {
  TrendingUp, FileText, Clock, BarChart3,
  Brain, ArrowRight, CheckCircle, XCircle,
} from 'lucide-react'
import { useAsyncData } from '../../../hooks/useAsyncData'
import api from '../../../services/api'
import { fetchModelMetadata } from '../../../services/mlMetadata'
import { formatINR } from '../../../utils/format'
import StatusBadge from '../../../components/StatusBadge'
import ErrorState from '../../../components/ErrorState'
import { SkeletonCards } from '../../../components/Skeleton'
import './AnalyticsPage.css'

const COLORS = ['#10b981', '#f43f5e', '#f59e0b', '#6366f1', '#06b6d4', '#8b5cf6']

const INR_K = (n) => {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`
  if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`
  return `₹${n}`
}

const darkTooltipStyle = {
  contentStyle: {
    background: '#0f1421',
    border: '1px solid rgba(255,255,255,.1)',
    borderRadius: 10,
    color: '#e2e8f0',
    fontSize: 12,
  },
  itemStyle: { color: '#94a3b8' },
  labelStyle: { color: '#f8fafc', fontWeight: 700 },
}

function ChartCard({ title, subtitle, children }) {
  return (
    <div className="chart-card">
      <div className="chart-card-header">
        <h3 className="chart-title">{title}</h3>
        {subtitle && <p className="chart-sub">{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}

function KpiCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="kpi-card" style={{ '--c': color }}>
      <div className="kpi-icon"><Icon size={18} /></div>
      <div>
        <p className="kpi-value">{value}</p>
        <p className="kpi-label">{label}</p>
        {sub && <p className="kpi-sub">{sub}</p>}
      </div>
    </div>
  )
}

export default function AnalyticsPage() {
  const fetchAnalyticsData = useCallback(async () => {
    const [analyticsRes, mlMeta] = await Promise.all([
      api.get('/analytics'),
      fetchModelMetadata(),
    ])
    const analytics = analyticsRes.data?.data || null
    return {
      data: analytics,
      modelInfo: analytics?.modelPerformance || mlMeta || null,
    }
  }, [])

  const { data: payload, loading, error, reload } = useAsyncData(fetchAnalyticsData, {
    data: null,
    modelInfo: null,
  })
  const data = payload?.data || null
  const modelInfo = payload?.modelInfo || null

  if (loading) {
    return (
      <div className="analytics-page">
        <SkeletonCards count={5} />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="analytics-page">
        <ErrorState title="Analytics Unavailable" message={error || 'No analytics data returned.'} onRetry={() => reload(false)} />
      </div>
    )
  }

  const trendMap = {}
  data.approvalTrends?.forEach((item) => {
    if (!trendMap[item.month]) trendMap[item.month] = { month: item.month }
    trendMap[item.month][item.status] = item.count
  })
  const trendData = Object.values(trendMap).sort((a, b) => a.month.localeCompare(b.month))

  const loanBuckets = (data.loanAmountDistribution || []).map((b) => ({
    name: INR_K(Number(String(b.bucket).replace(/[^0-9]/g, ''))),
    count: b.count,
  }))

  const creditBuckets = (data.creditScoreDistribution || []).map((b) => ({
    name: b.bucket,
    count: b.count,
  }))

  const riskBuckets = (data.riskDistribution || []).map((r) => ({
    name: r.riskLevel,
    value: r.count,
  }))

  const pendingApplications = data.pendingApplications ?? Math.max(
    0,
    (data.totalApplications || 0) - (data.approvedApplications || 0) - (data.rejectedApplications || 0)
  )

  const pieData = [
    { name: 'Approved', value: data.approvedApplications || 0 },
    { name: 'Rejected', value: data.rejectedApplications || 0 },
    { name: 'Pending', value: pendingApplications },
  ].filter((d) => d.value > 0)

  const recentApps = data.recentApplications || []
  const axisStyle = { fill: '#64748b', fontSize: 11 }

  return (
    <div className="analytics-page">
      <div className="analytics-header">
        <div className="admin-eyebrow">
          <BarChart3 size={12} />
          <span>MongoDB Aggregations</span>
        </div>
        <h1>Analytics Dashboard</h1>
        <p className="admin-subtitle">Live portfolio metrics, risk distribution, application trends, and ML evaluation telemetry</p>
      </div>

      <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))' }}>
        <KpiCard icon={FileText} label="Total Applications" value={data.totalApplications} sub="All submissions" color="#6366f1" />
        <KpiCard icon={Clock} label="Pending Review" value={pendingApplications} sub="Awaiting decision" color="#f59e0b" />
        <KpiCard icon={CheckCircle} label="Approved" value={data.approvedApplications} sub="Admin approved" color="#10b981" />
        <KpiCard icon={XCircle} label="Rejected" value={data.rejectedApplications} sub="Admin declined" color="#f43f5e" />
        <KpiCard icon={TrendingUp} label="Approval Rate" value={`${data.approvalRate}%`} sub={`Avg Loan ${formatINR(data.averageLoanAmount)}`} color="#06b6d4" />
      </div>

      <div className="charts-grid">
        <ChartCard title="Decision Distribution" subtitle="Approved vs Rejected vs Pending">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                innerRadius={50}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip {...darkTooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Risk Distribution" subtitle="ML-assessed portfolio risk tiers">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={riskBuckets} barSize={32}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" />
              <XAxis dataKey="name" tick={axisStyle} axisLine={false} tickLine={false} />
              <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
              <Tooltip {...darkTooltipStyle} />
              <Bar dataKey="value" fill="#06b6d4" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Application Trends" subtitle="Monthly submission volume">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.monthlyTrends || []} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" />
              <XAxis dataKey="month" tick={axisStyle} axisLine={false} tickLine={false} />
              <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
              <Tooltip {...darkTooltipStyle} />
              <Bar dataKey="applications" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Approval vs Rejection Trends" subtitle="Month-over-month outcomes">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" />
              <XAxis dataKey="month" tick={axisStyle} axisLine={false} tickLine={false} />
              <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
              <Tooltip {...darkTooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
              <Line type="monotone" dataKey="approved" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4, fill: '#10b981' }} />
              <Line type="monotone" dataKey="rejected" stroke="#f43f5e" strokeWidth={2.5} dot={{ r: 4, fill: '#f43f5e' }} />
              <Line type="monotone" dataKey="pending_review" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3, fill: '#f59e0b' }} strokeDasharray="5 3" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Loan Amount Distribution" subtitle="₹ brackets">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={loanBuckets} layout="vertical" barSize={16}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" />
              <XAxis type="number" tick={axisStyle} axisLine={false} tickLine={false} />
              <YAxis dataKey="name" type="category" tick={axisStyle} width={64} axisLine={false} tickLine={false} />
              <Tooltip {...darkTooltipStyle} />
              <Bar dataKey="count" fill="#8b5cf6" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Credit Score Distribution" subtitle={`Portfolio avg: ${data.averageCreditScore || '—'}`}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={creditBuckets} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.06)" />
              <XAxis dataKey="name" tick={axisStyle} axisLine={false} tickLine={false} />
              <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
              <Tooltip {...darkTooltipStyle} />
              <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="charts-grid" style={{ marginTop: 16 }}>
        <ChartCard
          title="ML Model Performance Metrics"
          subtitle={modelInfo?.model_version ? `Version ${modelInfo.model_version} · ${modelInfo.dataset_info?.data_type || 'synthetic'} dataset` : 'Live model telemetry'}
        >
          {modelInfo?.all_results ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {Object.entries(modelInfo.all_results).map(([name, m]) => (
                <div
                  key={name}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--surface-2)',
                    border: name === modelInfo.best_model ? '1px solid rgba(99,102,241,.4)' : '1px solid var(--border)',
                  }}
                >
                  <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--heading)' }}>
                    {name} {name === modelInfo.best_model && <span className="badge badge-blue">Active</span>}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    F1 {(Number(m.f1_score || 0) * 100).toFixed(1)}% · AUC {(Number(m.roc_auc || 0) * 100).toFixed(1)}% · Acc {(Number(m.accuracy || 0) * 100).toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: '24px 8px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              <Brain size={24} style={{ margin: '0 auto 8px', opacity: 0.6 }} />
              <p>Live model evaluation metrics are unavailable while the ML service is offline.</p>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Recent Applications" subtitle="Latest submissions across the platform">
          {recentApps.length === 0 ? (
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', padding: '20px 0' }}>
              No loan applications recorded yet.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {recentApps.slice(0, 5).map((app) => (
                <div
                  key={app._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--surface-2)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div>
                    <p style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--heading)' }}>
                      {app.userId?.name || 'Applicant'} · {formatINR(app.loanAmount)}
                    </p>
                    <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                      {app.loanPurpose} · {app.riskLevel || 'Pending'}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <StatusBadge status={app.status} />
                    <Link to={`/admin/applications/${app._id}`} className="table-link">
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ChartCard>
      </div>
    </div>
  )
}
