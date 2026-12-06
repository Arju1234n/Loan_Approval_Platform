import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, Legend } from 'recharts'
import { Download } from 'lucide-react'
import toast from 'react-hot-toast'
import { formatINR, formatPercent } from '@creditwise/shared-utils'
import { ENDPOINTS } from '@creditwise/api-contracts'
import api from '../services/api'
import { useAsyncData } from '../hooks/useAsyncData'
import ErrorState from '../components/ErrorState'
import { CardSkeleton, TableSkeleton } from '../components/Skeleton'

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

  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <h1 className="cw-page-title">Analytics, Model Metrics &amp; Fairness</h1>
          <p className="cw-page-sub">Portfolio distributions, Scikit-learn calibrated performance, and disparity monitoring.</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="cw-btn cw-btn-secondary" onClick={() => exportReport('csv')}>
            <Download size={15} /> Export CSV
          </button>
          <button type="button" className="cw-btn cw-btn-primary" onClick={() => exportReport('json')}>
            <Download size={15} /> Export JSON
          </button>
        </div>
      </div>

      <div className="cw-grid-4">
        <div className="cw-kpi-card"><span className="cw-kpi-label">Approval Rate</span><p className="cw-kpi-value">{data.approvalRate}%</p></div>
        <div className="cw-kpi-card"><span className="cw-kpi-label">Average Loan Amount</span><p className="cw-kpi-value">{formatINR(data.averageLoanAmount)}</p></div>
        <div className="cw-kpi-card"><span className="cw-kpi-label">Average Credit Score</span><p className="cw-kpi-value">{data.averageCreditScore}</p></div>
        <div className="cw-kpi-card"><span className="cw-kpi-label">Average DTI Ratio</span><p className="cw-kpi-value">{formatPercent(data.averageDtiRatio)}</p></div>
      </div>

      <div className="cw-grid-2">
        <section className="cw-card">
          <h2 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: 12 }}>Monthly Application Trends</h2>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <LineChart data={data.monthlyTrends || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" />
                <XAxis dataKey="month" fontSize={12} stroke="#667085" />
                <YAxis fontSize={12} allowDecimals={false} stroke="#667085" />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="applications" name="Applications" stroke="#2563EB" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="cw-card">
          <h2 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: 12 }}>DTI Ratio Distribution</h2>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={data.dtiDistribution || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" />
                <XAxis dataKey="bucket" fontSize={12} stroke="#667085" />
                <YAxis fontSize={12} allowDecimals={false} stroke="#667085" />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="count" name="Applications" fill="#12B76A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="cw-card">
          <h2 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: 12 }}>Loan Amount Distribution</h2>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={data.loanAmountDistribution || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" />
                <XAxis dataKey="bucket" fontSize={12} stroke="#667085" />
                <YAxis fontSize={12} allowDecimals={false} stroke="#667085" />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="count" name="Applications" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="cw-card">
          <h2 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: 12 }}>Model Performance ({data.modelPerformance?.best_model || 'Unavailable'})</h2>
          <div className="cw-grid-2">
            <div className="cw-card-muted"><span className="cw-field-hint">Accuracy</span><p className="cw-tabular" style={{ fontWeight: 700, fontSize: '1.15rem' }}>{metrics.accuracy != null ? `${(metrics.accuracy * 100).toFixed(2)}%` : 'N/A'}</p></div>
            <div className="cw-card-muted"><span className="cw-field-hint">ROC-AUC</span><p className="cw-tabular" style={{ fontWeight: 700, fontSize: '1.15rem' }}>{metrics.roc_auc != null ? metrics.roc_auc.toFixed(4) : 'N/A'}</p></div>
            <div className="cw-card-muted"><span className="cw-field-hint">F1 Score</span><p className="cw-tabular" style={{ fontWeight: 700, fontSize: '1.15rem' }}>{metrics.f1_score != null ? metrics.f1_score.toFixed(4) : 'N/A'}</p></div>
            <div className="cw-card-muted"><span className="cw-field-hint">Brier Score</span><p className="cw-tabular" style={{ fontWeight: 700, fontSize: '1.15rem' }}>{metrics.brier_score != null ? metrics.brier_score.toFixed(4) : 'N/A'}</p></div>
          </div>
        </section>
      </div>

      <section className="cw-card">
        <h2 style={{ fontSize: '0.98rem', fontWeight: 700, marginBottom: 12 }}>Fairness Monitoring (By Property Area)</h2>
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
              {(fairness.propertyAreaRates || []).length === 0 ? (
                <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--cw-text-muted)' }}>No applications available for fairness breakdown.</td></tr>
              ) : fairness.propertyAreaRates.map((row) => (
                <tr key={row.group}>
                  <td style={{ fontWeight: 600 }}>{row.group}</td>
                  <td className="cw-tabular">{row.total}</td>
                  <td className="cw-tabular">{formatPercent(row.approvedRate)}</td>
                  <td className="cw-tabular">{formatPercent(row.mlRecommendRate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
