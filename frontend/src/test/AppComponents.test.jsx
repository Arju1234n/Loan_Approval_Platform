import { describe, test, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthContext } from '../hooks/authContext'
import StatusBadge from '../components/StatusBadge'
import ConfirmDialog from '../components/ConfirmDialog'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
import NotFoundPage from '../components/NotFoundPage'
import LandingPage from '../features/landing/pages/LandingPage'
import LoginPage from '../features/auth/pages/LoginPage'
import ApplyPage from '../features/loan/pages/ApplyPage'
import ApplicationReviewPage from '../features/admin/pages/ApplicationReviewPage'
import api from '../services/api'

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
  },
}))

function renderWithAuth(ui, authValue = { user: null, loading: false, login: vi.fn(), register: vi.fn(), logout: vi.fn() }, initialEntries = ['/']) {
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter initialEntries={initialEntries}>
        {ui}
      </MemoryRouter>
    </AuthContext.Provider>
  )
}

describe('CreditWise UI Components & Pages', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test('renders StatusBadge variants and reusable states', () => {
    render(
      <div>
        <StatusBadge status="pending_review" />
        <StatusBadge status="info_requested" />
        <StatusBadge status="approved" />
        <EmptyState title="Empty View" description="Nothing found" />
        <ErrorState title="Error View" message="Failed request" onRetry={vi.fn()} />
      </div>
    )
    expect(screen.getByText('Pending Review')).toBeInTheDocument()
    expect(screen.getByText('Info Requested')).toBeInTheDocument()
    expect(screen.getByText('Approved')).toBeInTheDocument()
    expect(screen.getByText('Empty View')).toBeInTheDocument()
    expect(screen.getByText('Error View')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument()
  })

  test('ConfirmDialog disables submit when disabled=true and triggers callbacks', () => {
    const onConfirm = vi.fn()
    const onCancel = vi.fn()
    render(
      <ConfirmDialog
        open
        title="Confirm Override"
        description="Reason required"
        disabled
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    )
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  test('renders LandingPage and NotFoundPage accurately', () => {
    renderWithAuth(<LandingPage />)
    expect(screen.getByText(/Transparent Credit Risk Assessment/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sign In' })).toHaveAttribute('href', '/login')
    expect(screen.queryByRole('link', { name: /Admin Portal/i })).not.toBeInTheDocument()

    renderWithAuth(<NotFoundPage />)
    expect(screen.getByText('Page not found')).toBeInTheDocument()
  })

  test('LoginPage calls login and handles invalid credentials error', async () => {
    const loginMock = vi.fn().mockRejectedValueOnce(new Error('Invalid credentials.'))
    renderWithAuth(<LoginPage />, { user: null, loading: false, login: loginMock })

    fireEvent.change(screen.getByLabelText(/Email address/i), { target: { value: 'user@example.com' } })
    fireEvent.change(screen.getByLabelText(/Password/i), { target: { value: 'wrongpass' } })
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }))

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith('user@example.com', 'wrongpass')
      expect(screen.getByText('Invalid credentials.')).toBeInTheDocument()
    })
  })

  test('ApplyPage renders all 18 attributes + monthly debt obligations, updates DTI preview, and enforces Unemployed conditional rule', async () => {
    api.post.mockResolvedValueOnce({ data: { data: { _id: 'app123' } } })

    renderWithAuth(
      <Routes>
        <Route path="/apply" element={<ApplyPage />} />
        <Route path="/result/:id" element={<div>Result Loaded</div>} />
      </Routes>,
      { user: { name: 'Tester', role: 'user' }, loading: false },
      ['/apply']
    )

    fireEvent.change(screen.getByLabelText(/Age/i), { target: { value: '30' } })
    fireEvent.change(screen.getByLabelText(/Gender/i), { target: { value: 'Female' } })
    fireEvent.change(screen.getByLabelText(/Marital Status/i), { target: { value: 'Married' } })
    fireEvent.change(screen.getByLabelText(/Education Level/i), { target: { value: 'Graduate' } })
    fireEvent.change(screen.getByLabelText(/Property Area/i), { target: { value: 'Urban' } })
    fireEvent.change(screen.getByLabelText(/Employment Status/i), { target: { value: 'Unemployed' } })
    expect(screen.getByLabelText(/Employer Category/i)).toHaveValue('Unemployed')
    expect(screen.getByLabelText(/Employer Category/i)).toBeDisabled()

    fireEvent.change(screen.getByLabelText(/Employment Status/i), { target: { value: 'Salaried' } })
    fireEvent.change(screen.getByLabelText(/Employer Category/i), { target: { value: 'MNC' } })
    fireEvent.change(screen.getByLabelText(/^Applicant Monthly Income/i), { target: { value: '80000' } })
    fireEvent.change(screen.getByLabelText(/^Co-Applicant Monthly Income/i), { target: { value: '20000' } })
    fireEvent.change(screen.getByLabelText(/Credit Score/i), { target: { value: '750' } })
    fireEvent.change(screen.getByLabelText(/Existing Loans Count/i), { target: { value: '1' } })
    fireEvent.change(screen.getByLabelText(/Monthly Debt Obligations/i), { target: { value: '15000' } })
    fireEvent.change(screen.getByLabelText(/Loan Amount/i), { target: { value: '360000' } })
    fireEvent.change(screen.getByLabelText(/Loan Term/i), { target: { value: '36' } })
    fireEvent.change(screen.getByLabelText(/Loan Purpose/i), { target: { value: 'Home' } })

    expect(screen.getAllByText('25.0%').length).toBeGreaterThanOrEqual(1)

    fireEvent.click(screen.getByRole('button', { name: /Submit Application/i }))

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/loans/apply', expect.objectContaining({
        income: 80000,
        monthlyDebtObligations: 15000,
        loanAmount: 360000,
      }))
      expect(screen.getByText('Result Loaded')).toBeInTheDocument()
    })
  })

  test('ApplicationReviewPage requires mandatory reason before confirming admin override', async () => {
    api.get.mockImplementation((url) => {
      if (url.includes('/audit-logs')) {
        return Promise.resolve({ data: { data: [] } })
      }
      return Promise.resolve({
        data: {
          data: {
            _id: '507f1f77bcf86cd799439011',
            status: 'pending_review',
            prediction: 'Approved',
            confidence: 0.88,
            dtiRatio: 0.25,
            loanAmount: 300000,
            loanTerm: 36,
            loanPurpose: 'Home',
            income: 80000,
            coApplicantIncome: 0,
            monthlyDebtObligations: 5000,
            savings: 100000,
            collateralValue: 200000,
            creditScore: 760,
            existingLoans: 1,
            employmentStatus: 'Salaried',
            employerCategory: 'MNC',
            propertyArea: 'Urban',
            educationLevel: 'Graduate',
            createdAt: new Date().toISOString(),
            userId: { name: 'Priya', email: 'priya@example.com' },
            reasons: ['Strong Credit Score'],
            riskFactors: [],
          },
        },
      })
    })
    api.patch.mockResolvedValueOnce({ data: { success: true } })

    renderWithAuth(
      <Routes>
        <Route path="/admin/applications/:id" element={<ApplicationReviewPage />} />
      </Routes>,
      { user: { name: 'Admin', role: 'admin' }, loading: false },
      ['/admin/applications/507f1f77bcf86cd799439011']
    )

    await waitFor(() => {
      expect(screen.getByText(/Priya —/i)).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: /Approve Loan/i }))
    const dialog = screen.getByRole('dialog')
    const confirmBtn = within(dialog).getByRole('button', { name: /Approve Loan/i })
    expect(confirmBtn).toBeDisabled()

    fireEvent.change(within(dialog).getByPlaceholderText(/Document why you are approving/i), {
      target: { value: 'Verified salary and collateral documentation.' },
    })
    expect(confirmBtn).not.toBeDisabled()
    fireEvent.click(confirmBtn)

    await waitFor(() => {
      expect(api.patch).toHaveBeenCalledWith(
        '/admin/applications/507f1f77bcf86cd799439011/override',
        { status: 'approved', adminNote: 'Verified salary and collateral documentation.' }
      )
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })
})
