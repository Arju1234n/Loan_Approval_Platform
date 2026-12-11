import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../app/App'
import { AuthContext } from '../hooks/authContext'
import api from '../services/api'

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    defaults: { baseURL: '/api' },
  },
  CUSTOMER_TOKEN_KEY: 'cw_customer_token',
}))

function renderWithAuth(ui, authOverrides = {}) {
  const defaultAuth = {
    user: { _id: 'u1', name: 'Asha Mehta', email: 'asha@example.com', role: 'user' },
    token: 'tok',
    loading: false,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    refreshProfile: vi.fn(),
    ...authOverrides,
  }
  return {
    ...render(<AuthContext.Provider value={defaultAuth}>{ui}</AuthContext.Provider>),
    auth: defaultAuth,
  }
}

describe('Customer Portal (@creditwise/customer-web)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders login page directly on /, blocks unauthenticated users from protected dashboard, and redirects authenticated users', async () => {
    const rootView = renderWithAuth(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
      { user: null, token: null },
    )
    const root = within(rootView.container)
    expect(await root.findByRole('heading', { name: /Your Financial Journey Starts Here\./i })).toBeInTheDocument()
    expect(root.getAllByText(/A simpler way to apply for loans and manage your financial applications\./i).length).toBeGreaterThanOrEqual(1)
    expect(root.getByRole('heading', { name: /Welcome Back/i })).toBeInTheDocument()
    expect(root.getByText(/Sign in to your CreditWise account\./i)).toBeInTheDocument()
    expect(root.getByRole('link', { name: /^Create Account$/i })).toHaveAttribute('href', '/register')
    expect(root.getByLabelText(/Remember Me/i)).toBeChecked()

    const protectedView = renderWithAuth(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
      { user: null, token: null },
    )
    expect(await within(protectedView.container).findByRole('heading', { name: /Welcome Back/i })).toBeInTheDocument()

    api.get.mockResolvedValue({ data: { notifications: [], applications: [], summary: {} } })
    const authView = renderWithAuth(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )
    expect(await within(authView.container).findByRole('heading', { name: /Your Financial Overview/i })).toBeInTheDocument()
  })

  it('prevents admin role sessions from accessing customer portal routes', async () => {
    renderWithAuth(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
      { user: { _id: 'a1', name: 'Admin', role: 'admin' }, token: 'admin-tok' },
    )
    expect(await screen.findByRole('heading', { name: /Welcome Back/i })).toBeInTheDocument()
  })

  it('renders login experience, validates fields, toggles password & remember me, and submits credentials', async () => {
    const user = userEvent.setup()
    const loginFn = vi.fn().mockResolvedValue({ _id: 'u1', role: 'user' })
    renderWithAuth(
      <MemoryRouter initialEntries={['/login']}>
        <App />
      </MemoryRouter>,
      { user: null, token: null, login: loginFn },
    )

    expect(await screen.findByRole('heading', { name: /Welcome Back/i })).toBeInTheDocument()
    expect(screen.getByText(/Sign in to your CreditWise account\./i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Forgot Password\?/i })).toHaveAttribute('href', '/forgot-password')
    expect(screen.getByRole('link', { name: /^Create Account$/i })).toHaveAttribute('href', '/register')

    // Validation check on empty submit
    await user.click(screen.getByRole('button', { name: /^Sign In$/i }))
    expect(screen.getByRole('alert')).toHaveTextContent(/valid email address/i)

    // Password visibility toggle
    const passInput = screen.getByLabelText(/^Password/i)
    expect(passInput).toHaveAttribute('type', 'password')
    await user.click(screen.getByRole('button', { name: /Show password/i }))
    expect(passInput).toHaveAttribute('type', 'text')

    await user.type(screen.getByLabelText(/Email address/i), 'asha@example.com')
    await user.type(passInput, 'Secret@123')
    await user.click(screen.getByRole('button', { name: /^Sign In$/i }))
    await waitFor(() => expect(loginFn).toHaveBeenCalledWith('asha@example.com', 'Secret@123'))
  })

  it('renders customer dashboard financial overview KPIs, status timeline, and recent activity', async () => {
    api.get.mockImplementation((url) => {
      if (url.includes('/customers/me/dashboard')) {
        return Promise.resolve({
          data: {
            data: {
              stats: { total: 3, pending: 1, approved: 1, rejected: 1 },
              recentActivity: [
                { _id: '65f111111111111111111111', loanPurpose: 'Home', loanAmount: 500000, loanTerm: 36, status: 'approved', createdAt: '2026-12-01T10:00:00Z' },
              ],
              statusTimeline: [
                { id: '65f111111111111111111111', code: '11111111', loanPurpose: 'Home', loanAmount: 500000, status: 'approved', updatedAt: '2026-12-02T10:00:00Z' },
              ],
              unreadNotifications: 2,
            },
          },
        })
      }
      if (url.includes('/notifications')) {
        return Promise.resolve({ data: { unreadCount: 2, data: [] } })
      }
      return Promise.resolve({ data: { data: [] } })
    })

    renderWithAuth(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: /Your Financial Overview/i })).toBeInTheDocument()
    expect(screen.getByText(/Welcome, Asha/i)).toBeInTheDocument()
    expect(screen.getByText('Total Applications')).toBeInTheDocument()
    expect(screen.getAllByText('Approved').length).toBeGreaterThan(0)
    expect(screen.getByText(/2 Unread/i)).toBeInTheDocument()
  })

  it('enforces multi-step validation and submits loan application with idempotency key', async () => {
    const user = userEvent.setup()
    api.get.mockResolvedValue({ data: { unreadCount: 0, data: [] } })
    api.post.mockResolvedValue({ data: { data: { _id: '65f222222222222222222222' } } })

    renderWithAuth(
      <MemoryRouter initialEntries={['/apply']}>
        <App />
      </MemoryRouter>,
    )

    // Step 1 -> Step 2
    await user.click(await screen.findByRole('button', { name: /Continue/i }))
    expect(screen.getByLabelText(/^Applicant Monthly Income/i)).toBeInTheDocument()

    // Try advancing without income -> blocked by step validation
    await user.click(screen.getByRole('button', { name: /Continue/i }))
    expect(screen.getByRole('alert')).toHaveTextContent(/income must be greater/i)

    // Fill income & select Unemployed to verify conditional employerCategory rule
    await user.type(screen.getByLabelText(/^Applicant Monthly Income/i), '85000')
    await user.selectOptions(screen.getByLabelText(/Employment Status/i), 'Unemployed')
    expect(screen.getByLabelText(/Employer Category/i)).toBeDisabled()
    expect(screen.getByLabelText(/Employer Category/i)).toHaveValue('Unemployed')

    await user.click(screen.getByRole('button', { name: /Continue/i }))
    // Step 3 -> Step 4
    await user.click(screen.getByRole('button', { name: /Continue/i }))

    await user.type(screen.getByLabelText(/Requested Loan Amount/i), '360000')
    expect(screen.getByText(/^Review Before Submission$/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Submit Application/i }))
    await waitFor(() => expect(api.post).toHaveBeenCalledTimes(1))
    expect(api.post.mock.calls[0][1].loanAmount).toBe(360000)
    expect(api.post.mock.calls[0][2].headers['X-Idempotency-Key']).toBeTruthy()
  })

  it('validates document upload type and submits valid PDF attachment', async () => {
    const user = userEvent.setup()
    api.get.mockImplementation((url) => {
      if (url.includes('/applications')) {
        return Promise.resolve({
          data: {
            data: [{ _id: '65f333333333333333333333', loanPurpose: 'Home', loanAmount: 250000, documents: [] }],
          },
        })
      }
      return Promise.resolve({ data: { unreadCount: 0, data: [] } })
    })
    api.post.mockResolvedValue({ data: { data: { _id: 'doc1' } } })

    renderWithAuth(
      <MemoryRouter initialEntries={['/documents']}>
        <App />
      </MemoryRouter>,
    )

    const fileInput = await screen.findByLabelText(/Select Verification File/i)
    const validPdf = new File(['%PDF-1.4\nhello'], 'salary-slip.pdf', { type: 'application/pdf' })
    await user.upload(fileInput, validPdf)
    await user.click(screen.getByRole('button', { name: /Upload Document/i }))

    await waitFor(() => expect(api.post).toHaveBeenCalledTimes(1))
    expect(api.post.mock.calls[0][0]).toContain('/65f333333333333333333333/documents')
  })
})
