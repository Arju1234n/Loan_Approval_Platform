import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../app/App'
import { AuthContext } from '../hooks/authContext'
import api, { resolveCustomerApiBase } from '../services/api'
import { ENDPOINTS } from '../shared/contracts'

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

function renderCustomer(ui, authOverrides = {}) {
  const defaultAuth = {
    user: { _id: 'u1', name: 'Asha Mehta', email: 'asha@example.com', role: 'user', phone: '9876543210', address: 'Mumbai' },
    token: 'tok',
    loading: false,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    refreshProfile: vi.fn(),
    ...authOverrides,
  }
  return render(<AuthContext.Provider value={defaultAuth}>{ui}</AuthContext.Provider>)
}

describe('Customer Secondary Pages (@creditwise/customer-web)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders history, status tracking, application details with info response, notifications, profile, and support pages', async () => {
    const user = userEvent.setup()
    api.get.mockImplementation((url) => {
      if (url.includes('/applications/65f999999999999999999999')) {
        return Promise.resolve({
          data: {
            data: {
              _id: '65f999999999999999999999',
              loanPurpose: 'Education',
              loanAmount: 180000,
              loanTerm: 24,
              income: 60000,
              coApplicantIncome: 0,
              dtiRatio: 0.2,
              creditScore: 730,
              savings: 50000,
              collateralValue: 0,
              mlStatus: 'completed',
              riskLevel: 'Low Risk',
              status: 'info_requested',
              adminNote: 'Please clarify employer tenure.',
              reasons: ['Good Credit Score'],
              riskFactors: [],
              documents: [],
              createdAt: '2026-12-03T10:00:00Z',
            },
          },
        })
      }
      if (url.includes('/applications')) {
        return Promise.resolve({
          data: {
            data: [
              { _id: '65f999999999999999999999', loanPurpose: 'Education', loanAmount: 180000, loanTerm: 24, dtiRatio: 0.2, status: 'info_requested', createdAt: '2026-12-03T10:00:00Z' },
            ],
          },
        })
      }
      if (url.includes('/notifications')) {
        return Promise.resolve({
          data: {
            unreadCount: 1,
            data: [{ _id: 'n1', title: 'Info Requested', message: 'Upload tenure proof', read: false, createdAt: '2026-12-03T12:00:00Z' }],
          },
        })
      }
      return Promise.resolve({ data: { data: [] } })
    })
    api.post.mockResolvedValue({ data: { success: true, message: 'Sent' } })
    api.patch.mockResolvedValue({ data: { user: { _id: 'u1', name: 'Asha Updated', email: 'asha@example.com', role: 'user' } } })

    renderCustomer(
      <MemoryRouter initialEntries={['/history']}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByText('Education')).toBeInTheDocument()

    renderCustomer(
      <MemoryRouter initialEntries={['/status']}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByText(/Application Submitted/i)).toBeInTheDocument()

    renderCustomer(
      <MemoryRouter initialEntries={['/applications/65f999999999999999999999']}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByText('Please clarify employer tenure.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Credit Risk Insights/i })).toBeInTheDocument()
    await user.type(screen.getByPlaceholderText(/Describe any additional income details/i), 'Working at current firm for 4 years.')
    await user.click(screen.getByRole('button', { name: /Send Response/i }))
    await waitFor(() => expect(api.post).toHaveBeenCalled())

    renderCustomer(
      <MemoryRouter initialEntries={['/notifications']}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByText('Upload tenure proof')).toBeInTheDocument()

    renderCustomer(
      <MemoryRouter initialEntries={['/profile']}>
        <App />
      </MemoryRouter>,
    )
    await user.click(await screen.findByRole('button', { name: /Save Changes/i }))
    await waitFor(() => expect(api.patch).toHaveBeenCalled())

    renderCustomer(
      <MemoryRouter initialEntries={['/support']}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByText(/Frequently Asked Questions/i)).toBeInTheDocument()

    renderCustomer(
      <MemoryRouter initialEntries={['/forgot-password']}>
        <App />
      </MemoryRouter>,
      { user: null, token: null },
    )
    expect(await screen.findByRole('heading', { name: /Reset your password/i })).toBeInTheDocument()

    // Ensure API base URL + endpoint contract never produces double /api/api prefix
    expect(`${resolveCustomerApiBase()}${ENDPOINTS.AUTH.REGISTER}`).toBe('/api/v1/auth/register')

    // Register, Calculators & 404 routes render cleanly
    renderCustomer(
      <MemoryRouter initialEntries={['/register']}>
        <App />
      </MemoryRouter>,
      { user: null, token: null },
    )
    expect(await screen.findByRole('heading', { name: /Start Your Loan Journey/i })).toBeInTheDocument()

    renderCustomer(
      <MemoryRouter initialEntries={['/calculators']}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByRole('heading', { name: /EMI & Loan Eligibility Calculators/i })).toBeInTheDocument()

    renderCustomer(
      <MemoryRouter initialEntries={['/does-not-exist']}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByText(/Page not found/i)).toBeInTheDocument()
  })
})
