import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor, within, cleanup } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthContext } from '../hooks/authContext'
import AdminDashboard from '../features/admin/pages/AdminDashboard'
import AnalyticsPage from '../features/analytics/pages/AnalyticsPage'
import api from '../services/api'

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
  },
}))

vi.mock('recharts', () => {
  const Box = ({ children }) => <div>{children}</div>
  return {
    ResponsiveContainer: Box,
    BarChart: Box,
    LineChart: Box,
    PieChart: Box,
    Pie: Box,
    Bar: () => null,
    Line: () => null,
    Cell: () => null,
    XAxis: () => null,
    YAxis: () => null,
    CartesianGrid: () => null,
    Tooltip: () => null,
    Legend: () => null,
  }
})

const APPS = [
  {
    _id: '507f1f77bcf86cd799439011',
    status: 'pending_review',
    prediction: 'Approved',
    riskLevel: 'Low Risk',
    confidence: 0.87,
    dtiRatio: 0.25,
    loanAmount: 350000,
    loanTerm: 36,
    loanPurpose: 'Home',
    income: 85000,
    coApplicantIncome: 15000,
    savings: 120000,
    collateralValue: 200000,
    creditScore: 765,
    existingLoans: 1,
    employmentStatus: 'Salaried',
    employerCategory: 'MNC',
    reasons: ['Strong Credit Score'],
    riskFactors: [],
    adminNote: '',
    createdAt: new Date().toISOString(),
    userId: { name: 'Priya Sharma', email: 'priya@example.com' },
  },
  {
    _id: '507f1f77bcf86cd799439022',
    status: 'rejected',
    prediction: 'Rejected',
    riskLevel: 'High Risk',
    confidence: 0.81,
    dtiRatio: 0.62,
    loanAmount: 150000,
    loanTerm: 24,
    loanPurpose: 'Personal',
    income: 22000,
    coApplicantIncome: 0,
    savings: 2000,
    collateralValue: 0,
    creditScore: 560,
    existingLoans: 4,
    employmentStatus: 'Contract',
    employerCategory: 'Private',
    reasons: [],
    riskFactors: ['High DTI Ratio'],
    adminNote: 'Declined due to high DTI.',
    createdAt: new Date().toISOString(),
    userId: { name: 'Rohan Verma', email: 'rohan@example.com' },
  },
]

describe('AdminDashboard Interactions & AnalyticsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    cleanup()
  })

  test('AdminDashboard supports search, status filter, row expand, refresh, error retry, and mandatory override modal', async () => {
    api.get.mockRejectedValueOnce(new Error('Network down'))
    render(
      <AuthContext.Provider value={{ user: { name: 'Admin', role: 'admin' }, loading: false }}>
        <MemoryRouter>
          <AdminDashboard />
        </MemoryRouter>
      </AuthContext.Provider>
    )
    await waitFor(() => expect(screen.getByText('Admin Dashboard Unavailable')).toBeInTheDocument())

    api.get.mockImplementation((url) => {
      if (url.includes('/admin/dashboard')) {
        return Promise.resolve({
          data: {
            data: {
              cards: { totalUsers: 4, totalApplications: 2, pending: 1, approved: 0, rejected: 1, approvalRate: 0 },
              recentUsers: [],
              recentDecisions: [],
            },
          },
        })
      }
      if (url.includes('/admin/applications')) {
        return Promise.resolve({ data: { data: APPS } })
      }
      if (url.includes('/analytics/model-info')) {
        return Promise.resolve({ data: { data: { best_model: 'Random Forest', model_version: '2.0.0' } } })
      }
      return Promise.resolve({ data: { data: null } })
    })
    api.patch.mockResolvedValueOnce({ data: { success: true } })

    fireEvent.click(screen.getByRole('button', { name: /Retry/i }))
    await waitFor(() => expect(screen.getByText('Priya Sharma')).toBeInTheDocument())
    expect(screen.getByText('Rohan Verma')).toBeInTheDocument()

    // Expand row details
    const expandBtns = screen.getAllByRole('button', { name: 'Toggle row details' })
    fireEvent.click(expandBtns[0])
    expect(screen.getByText(/Income & Employment/i)).toBeInTheDocument()
    fireEvent.click(expandBtns[0])

    // Filter by search & status
    fireEvent.change(screen.getByPlaceholderText(/Search name, email, purpose/i), { target: { value: 'Priya' } })
    expect(screen.queryByText('Rohan Verma')).not.toBeInTheDocument()
    fireEvent.change(screen.getByPlaceholderText(/Search name, email, purpose/i), { target: { value: '' } })
    fireEvent.change(screen.getByDisplayValue('All Statuses'), { target: { value: 'rejected' } })
    expect(screen.queryByText('Priya Sharma')).not.toBeInTheDocument()
    fireEvent.change(screen.getByDisplayValue('Rejected'), { target: { value: '' } })

    // Open override modal from row action and confirm with mandatory reason
    const approveBtns = screen.getAllByRole('button', { name: /Approve/i })
    fireEvent.click(approveBtns[0])

    const dialog = screen.getByRole('dialog')
    const confirmBtn = within(dialog).getByRole('button', { name: /Confirm Approve/i })
    expect(confirmBtn).toBeDisabled()

    fireEvent.change(within(dialog).getByPlaceholderText(/Document the underwriting reason/i), {
      target: { value: 'Verified income documents and collateral.' },
    })
    expect(confirmBtn).not.toBeDisabled()
    fireEvent.click(confirmBtn)

    await waitFor(() => {
      expect(api.patch).toHaveBeenCalledWith(
        `/admin/applications/${APPS[0]._id}/override`,
        { status: 'approved', adminNote: 'Verified income documents and collateral.' }
      )
    })

    // Refresh button
    fireEvent.click(screen.getByRole('button', { name: /Refresh/i }))
    await waitFor(() => expect(api.get).toHaveBeenCalledWith('/admin/dashboard'))
  })

  test('AnalyticsPage renders error retry and full MongoDB aggregation charts + recent apps + ML metrics', async () => {
    api.get.mockRejectedValueOnce(new Error('Analytics timeout'))
    render(
      <AuthContext.Provider value={{ user: { name: 'Admin', role: 'admin' }, loading: false }}>
        <MemoryRouter>
          <AnalyticsPage />
        </MemoryRouter>
      </AuthContext.Provider>
    )
    await waitFor(() => expect(screen.getByText('Analytics Unavailable')).toBeInTheDocument())

    api.get.mockImplementation((url) => {
      if (url === '/analytics') {
        return Promise.resolve({
          data: {
            data: {
              totalApplications: 12,
              pendingApplications: 3,
              approvedApplications: 6,
              rejectedApplications: 3,
              approvalRate: 50,
              averageLoanAmount: 250000,
              averageCreditScore: 715,
              monthlyTrends: [{ month: '2026-11', applications: 5 }, { month: '2026-12', applications: 7 }],
              approvalTrends: [
                { month: '2026-11', status: 'approved', count: 3 },
                { month: '2026-12', status: 'rejected', count: 2 },
              ],
              riskDistribution: [
                { riskLevel: 'Low Risk', count: 7 },
                { riskLevel: 'High Risk', count: 5 },
              ],
              loanAmountDistribution: [
                { bucket: '50000', count: 4 },
                { bucket: '100000', count: 8 },
              ],
              creditScoreDistribution: [
                { bucket: '700', count: 9 },
              ],
              recentApplications: APPS,
              modelPerformance: {
                best_model: 'Random Forest',
                model_version: '2.0.0',
                dataset_info: { data_type: 'synthetic' },
                all_results: {
                  'Random Forest': { accuracy: 0.9421, f1_score: 0.9134, roc_auc: 0.9732 },
                  'Logistic Regression': { accuracy: 0.8316, f1_score: 0.7681, roc_auc: 0.9188 },
                },
              },
            },
          },
        })
      }
      return Promise.resolve({ data: { data: null } })
    })

    fireEvent.click(screen.getByRole('button', { name: /Retry/i }))
    await waitFor(() => expect(screen.getByText('Analytics Dashboard')).toBeInTheDocument())
    expect(screen.getByText('50%')).toBeInTheDocument()
    expect(screen.getByText('Risk Distribution')).toBeInTheDocument()
    expect(screen.getByText('ML Model Performance Metrics')).toBeInTheDocument()
    expect(screen.getByText('Random Forest')).toBeInTheDocument()
    expect(screen.getByText(/Priya Sharma/i)).toBeInTheDocument()
  })
})
