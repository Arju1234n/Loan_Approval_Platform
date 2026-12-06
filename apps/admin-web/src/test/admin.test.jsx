import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../app/App'
import { AuthContext } from '../hooks/authContext'
import api, { resolveAdminApiBase } from '../services/api'
import { ENDPOINTS } from '@creditwise/api-contracts'

vi.mock('../services/api', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    default: {
      get: vi.fn(),
      post: vi.fn(),
      patch: vi.fn(),
      defaults: { baseURL: '' },
    },
  }
})

function renderAdmin(ui, authOverrides = {}) {
  const defaultAuth = {
    user: { _id: 'a1', name: 'Priya Nair', email: 'priya@creditwise.com', role: 'admin' },
    token: 'admin-tok',
    loading: false,
    login: vi.fn(),
    logout: vi.fn(),
    ...authOverrides,
  }
  return render(<AuthContext.Provider value={defaultAuth}>{ui}</AuthContext.Provider>)
}

describe('Admin Operations Portal (@creditwise/admin-web)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('redirects non-admin or unauthenticated visitors to Admin Login and supports login submission', async () => {
    const user = userEvent.setup()
    const loginFn = vi.fn().mockResolvedValue({ _id: 'a1', role: 'admin' })
    renderAdmin(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
      { user: { _id: 'u1', name: 'Customer', role: 'user' }, token: 'user-tok', login: loginFn },
    )
    expect(await screen.findByRole('heading', { name: /Administrator Sign In/i })).toBeInTheDocument()
    await user.type(screen.getByLabelText(/Corporate Email/i), 'admin@creditwise.com')
    await user.type(screen.getByLabelText(/^Password/i), 'Admin@123')
    await user.click(screen.getByRole('button', { name: /Sign In to Operations/i }))
    await waitFor(() => expect(loginFn).toHaveBeenCalledWith('admin@creditwise.com', 'Admin@123'))
  })

  it('renders Executive Dashboard KPIs and recent administrative activities', async () => {
    api.get.mockResolvedValue({
      data: {
        data: {
          cards: { totalUsers: 12, totalApplications: 8, pending: 3, approved: 4, rejected: 1, approvalRate: 50 },
          riskDistribution: [{ riskLevel: 'Low Risk', count: 5 }],
          monthlyVolume: [{ month: '2026-12', status: 'approved', count: 4 }],
          recentDecisions: [
            {
              _id: 'log1',
              action: 'ADMIN_DECISION',
              adminId: { name: 'Priya Nair' },
              details: { newStatus: 'approved', adminNote: 'Income verified cleanly' },
              createdAt: '2026-12-06T10:00:00Z',
            },
          ],
        },
      },
    })

    renderAdmin(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Total Loan Applications')).toBeInTheDocument()
    expect(await screen.findByText('Income verified cleanly')).toBeInTheDocument()
  })

  it('supports underwriting queue search/filters and dossier decision with mandatory reason', async () => {
    const user = userEvent.setup()
    api.get.mockImplementation((url) => {
      if (url.endsWith('/underwriting/applications')) {
        return Promise.resolve({
          data: {
            total: 1,
            totalPages: 1,
            data: [
              {
                _id: '65f444444444444444444444',
                userId: { name: 'Karan Patel', email: 'karan@example.com' },
                loanPurpose: 'Business',
                loanAmount: 600000,
                dtiRatio: 0.24,
                riskLevel: 'Low Risk',
                status: 'pending_review',
                createdAt: '2026-12-05T10:00:00Z',
              },
            ],
          },
        })
      }
      return Promise.resolve({
        data: {
          data: {
            application: {
              _id: '65f444444444444444444444',
              userId: { name: 'Karan Patel', email: 'karan@example.com' },
              loanPurpose: 'Business',
              loanAmount: 600000,
              loanTerm: 48,
              income: 120000,
              coApplicantIncome: 0,
              creditScore: 775,
              dtiRatio: 0.24,
              employmentStatus: 'Salaried',
              employerCategory: 'MNC',
              savings: 250000,
              collateralValue: 300000,
              prediction: 'Approved',
              confidence: 0.89,
              riskLevel: 'Low Risk',
              modelVersion: '2.0.0',
              status: 'pending_review',
              topFeatureImportances: [{ feature: 'Credit_Score', importance: 0.34 }],
              riskFactors: [],
              documents: [],
            },
            decisionHistory: [],
          },
        },
      })
    })
    api.patch.mockResolvedValue({ data: { data: { status: 'approved' } } })

    renderAdmin(
      <MemoryRouter initialEntries={['/underwriting/65f444444444444444444444']}>
        <App />
      </MemoryRouter>,
    )

    expect(await screen.findByText(/Karan Patel/i)).toBeInTheDocument()
    expect(screen.getByText(/Credit_Score/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /^Approve$/i }))
    const confirmBtn = screen.getByRole('button', { name: /Confirm approved/i })
    expect(confirmBtn).toBeDisabled()

    await user.type(screen.getByLabelText(/Mandatory Decision Reason/i), 'Verified strong cashflow and credit profile.')
    expect(confirmBtn).toBeEnabled()
    await user.click(confirmBtn)

    await waitFor(() => expect(api.patch).toHaveBeenCalledTimes(1))
    expect(api.patch.mock.calls[0][1]).toEqual({
      status: 'approved',
      adminNote: 'Verified strong cashflow and credit profile.',
    })
  })

  it('renders underwriting queue, applicants management, analytics, immutable audit logs, and system settings', async () => {
    api.get.mockImplementation((url) => {
      if (url.includes('/audit-logs')) {
        return Promise.resolve({
          data: {
            totalPages: 1,
            data: [
              {
                _id: 'aud1',
                action: 'OVERRIDE_DECISION',
                targetId: '65f444444444444444444444',
                adminId: { name: 'Priya Nair', email: 'priya@creditwise.com' },
                details: { previousStatus: 'pending_review', newStatus: 'rejected', mlRecommendation: 'Approved', wasOverride: true, adminNote: 'Unverified employer' },
                createdAt: '2026-12-06T12:00:00Z',
              },
            ],
          },
        })
      }
      if (url.includes('/admin/users')) {
        return Promise.resolve({
          data: {
            data: [{ _id: 'u10', name: 'Neha Singh', email: 'neha@example.com', phone: '9999999999', applicationCount: 2, isActive: true, createdAt: '2026-12-01T10:00:00Z' }],
          },
        })
      }
      if (url.includes('/analytics')) {
        return Promise.resolve({
          data: {
            data: {
              approvalRate: 62.5,
              averageLoanAmount: 420000,
              averageCreditScore: 735,
              averageDtiRatio: 0.28,
              monthlyTrends: [{ month: '2026-12', applications: 5 }],
              dtiDistribution: [{ bucket: '0.2', count: 3 }],
              loanAmountDistribution: [{ bucket: '25000', count: 4 }],
              modelPerformance: { best_model: 'Random Forest', metrics: { accuracy: 0.9263, roc_auc: 0.9821, f1_score: 0.8852, brier_score: 0.0467 } },
              fairnessMonitoring: { propertyAreaRates: [{ group: 'Urban', total: 4, approvedRate: 0.75, mlRecommendRate: 0.75 }] },
            },
          },
        })
      }
      if (url.includes('/system/health')) {
        return Promise.resolve({ data: { data: { api: { status: 'healthy' }, database: { status: 'connected' }, mlService: { status: 'healthy' } } } })
      }
      if (url.includes('/system/settings')) {
        return Promise.resolve({
          data: {
            data: {
              settings: { manualReviewThresholdAmount: 250000, maintenanceBanner: '' },
              rolesMatrix: [{ role: 'admin', label: 'Underwriting Administrator', permissions: ['decision_override'] }],
            },
          },
        })
      }
      if (url.includes('/system/model-info')) {
        return Promise.resolve({ data: { data: { best_model: 'Random Forest', model_version: '2.0.0', calibrated: true } } })
      }
      return Promise.resolve({ data: { total: 0, totalPages: 1, data: [] } })
    })

    renderAdmin(
      <MemoryRouter initialEntries={['/audit-logs']}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByText('Unverified employer')).toBeInTheDocument()
    expect(screen.getAllByText('OVERRIDE_DECISION').length).toBeGreaterThan(0)

    renderAdmin(
      <MemoryRouter initialEntries={['/applicants']}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByText('Neha Singh')).toBeInTheDocument()

    renderAdmin(
      <MemoryRouter initialEntries={['/analytics']}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByText('62.5%')).toBeInTheDocument()
    expect(screen.getByText('Urban')).toBeInTheDocument()

    renderAdmin(
      <MemoryRouter initialEntries={['/settings']}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByText(/Role & Permission Matrix/i)).toBeInTheDocument()
    expect(screen.getByText(/Underwriting Administrator/i)).toBeInTheDocument()

    renderAdmin(
      <MemoryRouter initialEntries={['/underwriting']}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByText(/Loan Underwriting Queue/i)).toBeInTheDocument()
    expect(await screen.findByText(/No applications match current filters/i)).toBeInTheDocument()
    expect(`${resolveAdminApiBase()}${ENDPOINTS.ADMIN.DASHBOARD}`).toBe('/api/v1/admin/dashboard')
  })
})
