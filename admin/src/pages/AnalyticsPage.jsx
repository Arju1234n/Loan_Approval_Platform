import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  AreaChart, Area, CartesianGrid, Legend,
} from 'recharts'
import { Download, CheckCircle2, IndianRupee, ShieldCheck, Activity } from 'lucide-react'
import toast from 'react-hot-toast'
import { formatINR, formatPercent } from '../shared/utils'
import { ENDPOINTS } from '../shared/contracts'
import api from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
import { CardSkeleton, TableSkeleton } from '../components/Skeleton'
import { Card, CardHeader, StatCard } from '../components/Card'
import Button from '../components/Button'

function AnalyticsTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="cw-chart-tooltip">
      {label && <p style={{ fontWeight: 700, marginBottom: 4 }}>{label}</p>}
      {payload.map((entry) => (
        <p key={entry.name} style={{ display: 'flex', justifyContent: 'space-between', gap: 14 }}>
          <span style={{ color: '#D0D5DD' }}>{entry.name}:</span>
          <strong className="cw-tabular">{entry.value}</strong>
        </p>
      ))}
    </div>
  )
}

export default function AnalyticsPage() {
  const { data, loading, error, reload } = useAsyncData(async () => {
    const res = await api.get(ENDPOINTS.ANALYTICS.OVERVIEW)
    return res.data?.data
  }, [])

  const exportReport = async (format) => {
    try {
      const res = await api.get(`${ENDPOINTS.ANALYTICS.EXPORT}?format=${format}`, {
        responseType: 'blob',
      })
      const url = URL.createObjectURL(res.data)
      const a = document.createElement('a')
      a.href = url
      a.download = `creditwise-analytics.${format}`
      a.click()
      URL.revokeObjectURL(url)
      toast.success(`Analytics exported (${format.toUpperCase()}) & audit logged`)
    } catch (err) {
      toast.error(err.message)
    }
  }

  if (loading) {
    return (
      <div className="cw-stack">
        <CardSkeleton count={4} />
        <TableSkeleton rows={5} />
      </div>
    )
  }
  if (error || !data) return <ErrorState title="Could not load analytics" message={error} onRetry={reload} />

  const metrics = data.modelPerformance?.metrics || {}
  const fairness = data.fairnessMonitoring || {}
  const propertyRates = fairness.propertyAreaRates || []
  const fairnessChartData = propertyRates.map((row) => ({
    group: row.group,
    approvedPct: Number(((row.approvedRate || 0) * 100).toFixed(1)),
    mlRecommendPct: Number(((row.mlRecommendRate || 0) * 100).toFixed(1)),
  }))

  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <p className="cw-page-eyebrow">Risk Intelligence &amp; Equity</p>
          <h1 className="cw-page-title">Analytics, Model Metrics &amp; Fairness</h1>
          <p className="cw-page-sub">Portfolio distributions, Scikit-learn calibrated performance, and disparity monitoring.</p>
        </div>
        <div className="cw-row-center">
          <Button variant="secondary" onClick={() => exportReport('csv')}>
            <Download size={15} /> Export CSV
          </Button>
          <Button variant="primary" onClick={() => exportReport('json')}>
            <Download size={15} /> Export JSON
          </Button>
        </div>
      </div>

      <div className="cw-grid-4">
        <StatCard label="Approval Rate" value={`${data.approvalRate}%`} meta="Approved vs total portfolio" icon={CheckCircle2} tone="success" />
        <StatCard label="Average Loan Amount" value={formatINR(data.averageLoanAmount)} meta="Mean requested principal" icon={IndianRupee} tone="blue" />
        <StatCard label="Average Credit Score" value={data.averageCreditScore} meta="Across submitted requests" icon={ShieldCheck} tone="navy" />
        <StatCard label="Average DTI Ratio" value={formatPercent(data.averageDtiRatio)} meta="Target benchmark ≤ 35%" icon={Activity} tone="warn" />
      </div>

      <div className="cw-grid-2">
        <Card>
          <CardHeader title="Monthly Application Trends" subtitle="Submission volume progression" />
          {(data.monthlyTrends || []).length === 0 ? (
            <EmptyState title="No trend history yet" description="Application counts by month appear after submissions arrive." />
          ) : (
            <div style={{ width: '100%', height: 250 }}>
              <ResponsiveContainer>
                <AreaChart data={data.monthlyTrends}>
                  <defs>
                    <linearGradient id="cwBlueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" vertical={false} />
                  <XAxis dataKey="month" fontSize={12} stroke="#667085" tickLine={false} />
                  <YAxis fontSize={12} allowDecimals={false} stroke="#667085" tickLine={false} axisLine={false} />
                  <Tooltip content={<AnalyticsTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Area type="monotone" dataKey="applications" name="Applications" stroke="#2563EB" strokeWidth={2.5} fill="url(#cwBlueFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card>
          <CardHeader title="DTI Ratio Distribution" subtitle="Affordability segmentation across applications" />
          {(data.dtiDistribution || []).length === 0 ? (
            <EmptyState title="No DTI distribution yet" description="DTI buckets populate automatically once scored." />
          ) : (
            <div style={{ width: '100%', height: 250 }}>
              <ResponsiveContainer>
                <BarChart data={data.dtiDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" vertical={false} />
                  <XAxis dataKey="bucket" fontSize={12} stroke="#667085" tickLine={false} />
                  <YAxis fontSize={12} allowDecimals={false} stroke="#667085" tickLine={false} axisLine={false} />
                  <Tooltip content={<AnalyticsTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="count" name="Applications" fill="#12B76A" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card>
          <CardHeader title="Loan Amount Distribution" subtitle="Requested loan principal brackets" />
          {(data.loanAmountDistribution || []).length === 0 ? (
            <EmptyState title="No amount distribution yet" description="Principal distribution populates once submissions arrive." />
          ) : (
            <div style={{ width: '100%', height: 250 }}>
              <ResponsiveContainer>
                <BarChart data={data.loanAmountDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" vertical={false} />
                  <XAxis dataKey="bucket" fontSize={12} stroke="#667085" tickLine={false} />
                  <YAxis fontSize={12} allowDecimals={false} stroke="#667085" tickLine={false} axisLine={false} />
                  <Tooltip content={<AnalyticsTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="count" name="Applications" fill="#2563EB" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card>
          <CardHeader
            title={`Model Performance (${data.modelPerformance?.best_model || 'Unavailable'})`}
            subtitle="Holdout validation telemetry from trained ML artifact"
          />
          <div className="cw-grid-2">
            <div className="cw-card-muted"><span className="cw-field-hint">Accuracy</span><p className="cw-tabular" style={{ fontWeight: 700, fontSize: '1.2rem', marginTop: 2 }}>{metrics.accuracy != null ? `${(metrics.accuracy * 100).toFixed(2)}%` : 'N/A'}</p></div>
            <div className="cw-card-muted"><span className="cw-field-hint">ROC-AUC</span><p className="cw-tabular" style={{ fontWeight: 700, fontSize: '1.2rem', marginTop: 2 }}>{metrics.roc_auc != null ? metrics.roc_auc.toFixed(4) : 'N/A'}</p></div>
            <div className="cw-card-muted"><span className="cw-field-hint">F1 Score</span><p className="cw-tabular" style={{ fontWeight: 700, fontSize: '1.2rem', marginTop: 2 }}>{metrics.f1_score != null ? metrics.f1_score.toFixed(4) : 'N/A'}</p></div>
            <div className="cw-card-muted"><span className="cw-field-hint">Brier Score</span><p className="cw-tabular" style={{ fontWeight: 700, fontSize: '1.2rem', marginTop: 2 }}>{metrics.brier_score != null ? metrics.brier_score.toFixed(4) : 'N/A'}</p></div>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Fairness Monitoring (By Property Area)"
          subtitle="Comparison between human underwriting approval rates and ML recommendation rates"
        />
        {fairnessChartData.length > 0 && (
          <div style={{ width: '100%', height: 220, marginBottom: 20 }}>
            <ResponsiveContainer>
              <BarChart data={fairnessChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" vertical={false} />
                <XAxis dataKey="group" fontSize={12} stroke="#667085" tickLine={false} />
                <YAxis fontSize={12} unit="%" stroke="#667085" tickLine={false} axisLine={false} />
                <Tooltip content={<AnalyticsTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="approvedPct" name="Final Approved Rate (%)" fill="#12B76A" radius={[4, 4, 0, 0]} />
                <Bar dataKey="mlRecommendPct" name="ML Recommend Rate (%)" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
        <div className="cw-table-wrap">
          <table className="cw-table">
            <thead>
              <tr>
                <th>Group</th>
                <th>Applications</th>
                <th>Final Approved Rate</th>
                <th>ML Recommend Rate</th>
              </tr>
            </thead>
            <tbody>
              {propertyRates.length === 0 ? (
                <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--cw-text-muted)' }}>No applications available for fairness breakdown.</td></tr>
              ) : propertyRates.map((row) => (
                <tr key={row.group}>
                  <td style={{ fontWeight: 600, color: 'var(--cw-heading)' }}>{row.group}</td>
                  <td className="cw-tabular">{row.total}</td>
                  <td className="cw-tabular">{formatPercent(row.approvedRate)}</td>
                  <td className="cw-tabular">{formatPercent(row.mlRecommendRate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
