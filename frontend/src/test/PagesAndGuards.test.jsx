import { describe, test, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor, within, cleanup } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthContext } from '../hooks/authContext'
import ProtectedRoute from '../routes/ProtectedRoute'
import GuestRoute from '../routes/GuestRoute'
import HomePage from '../features/dashboard/pages/HomePage'
import HistoryPage from '../features/loan/pages/HistoryPage'
import ResultPage from '../features/loan/pages/ResultPage'
import ApplicationDetailsPage from '../features/loan/pages/ApplicationDetailsPage'
import AdminDashboard from '../features/admin/pages/AdminDashboard'
import ProfilePage from '../features/profile/pages/ProfilePage'
import RegisterPage from '../features/auth/pages/RegisterPage'
import AdminLoginPage from '../features/auth/pages/AdminLoginPage'
import NotificationBell from '../components/NotificationBell'
import api from '../services/api'

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
  },
}))

const SAMPLE_APP = {
  _id: '507f1f77bcf86cd799439011',
  status: 'info_requested',
  prediction: 'Approved',
  riskLevel: 'Low Risk',
  modelVersion: '2.0.0',
  confidence: 0.86,
  dtiRatio: 0.25,
  loanAmount: 300000,
  loanTerm: 36,
  loanPurpose: 'Home',
  income: 80000,
  coApplicantIncome: 20000,
  monthlyDebtObligations: 15000,
  savings: 100000,
  collateralValue: 200000,
  creditScore: 760,
  existingLoans: 1,
  age: 31,
  dependents: 1,
  employmentStatus: 'Salaried',
  employerCategory: 'MNC',
  propertyArea: 'Urban',
  educationLevel: 'Graduate',
  adminNote: 'Please verify salary statement.',
  reasons: ['Strong Credit Score (>=750)'],
  riskFactors: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  userId: { _id: 'u1', name: 'Priya Sharma', email: 'priya@example.com' },
}

function renderRouted(ui, authValue, initialEntries = ['/']) {
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter initialEntries={initialEntries}>
        {ui}
      </MemoryRouter>
    </AuthContext.Provider>
  )
}

describe('Route Guards, User Pages & Admin Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test('ProtectedRoute and GuestRoute enforce strict user vs admin portal separation', () => {
    renderRouted(
      <Routes>
        <Route path="/admin" element={<ProtectedRoute adminOnly><div>Admin Secret</div></ProtectedRoute>} />
        <Route path="/dashboard" element={<div>User Dashboard</div>} />
      </Routes>,
      { user: { name: 'User', role: 'user' }, loading: false },
      ['/admin']
    )
    expect(screen.getByText('User Dashboard')).toBeInTheDocument()
    cleanup()

    renderRouted(
      <Routes>
        <Route path="/admin" element={<ProtectedRoute adminOnly><div>Admin Secret</div></ProtectedRoute>} />
        <Route path="/admin/login" element={<div>Admin Login Screen</div>} />
      </Routes>,
      { user: null, loading: false },
      ['/admin']
    )
    expect(screen.getByText('Admin Login Screen')).toBeInTheDocument()
    cleanup()

    renderRouted(
      <Routes>
        <Route path="/dashboard" element={<ProtectedRoute userOnly><div>User Dashboard</div></ProtectedRoute>} />
        <Route path="/admin" element={<div>Admin Home</div>} />
      </Routes>,
      { user: { name: 'Admin', role: 'admin' }, loading: false },
      ['/dashboard']
    )
    expect(screen.getByText('Admin Home')).toBeInTheDocument()
    cleanup()

    renderRouted(
      <Routes>
        <Route path="/login" element={<GuestRoute><div>Login Screen</div></GuestRoute>} />
        <Route path="/admin" element={<div>Admin Home</div>} />
      </Routes>,
      { user: { name: 'Admin', role: 'admin' }, loading: false },
      ['/login']
    )
    expect(screen.getByText('Admin Home')).toBeInTheDocument()
  })

  test('HomePage, HistoryPage, ResultPage, and ProfilePage render live data', async () => {
    api.get.mockImplementation((url) => {
      if (url.includes('/analytics/model-info')) {
        return Promise.resolve({
          data: {
            data: {
              best_model: 'Random Forest',
              model_version: '2.0.0',
              metrics: { f1_score: 0.8852, roc_auc: 0.9821 },
              all_results: { 'Random Forest': { accuracy: 0.9421, precision: 0.8657, recall: 0.9667, f1_score: 0.9134 } },
            },
          },
        })
      }
      if (url.includes('/loans/my-applications')) {
        return Promise.resolve({ data: { data: [SAMPLE_APP] } })
      }
      if (url.includes(`/loans/${SAMPLE_APP._id}`)) {
        return Promise.resolve({ data: { data: SAMPLE_APP } })
      }
      return Promise.resolve({ data: { data: [] } })
    })

    const auth = { user: { name: 'Priya Sharma', email: 'priya@example.com', role: 'user', createdAt: new Date().toISOString() }, loading: false }

    renderRouted(<HomePage />, auth)
    await waitFor(() => expect(screen.getByText(/Welcome back, Priya/i)).toBeInTheDocument())
    expect(screen.getByText(/Random Forest/i)).toBeInTheDocument()

    renderRouted(<HistoryPage />, auth)
    await waitFor(() => expect(screen.getByText('Home')).toBeInTheDocument())

    renderRouted(
      <Routes>
        <Route path="/result/:id" element={<ResultPage />} />
      </Routes>,
      auth,
      [`/result/${SAMPLE_APP._id}`]
    )
    await waitFor(() => expect(screen.getByText('Low Risk')).toBeInTheDocument())

    renderRouted(<ProfilePage />, auth)
    expect(screen.getByText('priya@example.com')).toBeInTheDocument()
  })

  test('ApplicationDetailsPage allows applicant to respond to info_requested', async () => {
    api.get.mockResolvedValue({ data: { data: SAMPLE_APP } })
    api.post.mockResolvedValueOnce({ data: { data: { ...SAMPLE_APP, status: 'pending_review' } } })

    renderRouted(
      <Routes>
        <Route path="/applications/:id" element={<ApplicationDetailsPage />} />
      </Routes>,
      { user: { name: 'Priya', role: 'user' }, loading: false },
      [`/applications/${SAMPLE_APP._id}`]
    )

    await waitFor(() => expect(screen.getByText(/Additional Information Requested/i)).toBeInTheDocument())

    fireEvent.change(screen.getByPlaceholderText(/Provide requested income clarification/i), {
      target: { value: 'Salary slips attached and verified.' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Submit Response/i }))

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        `/loans/${SAMPLE_APP._id}/respond`,
        { applicantResponse: 'Salary slips attached and verified.' }
      )
    })
  })

  test('AdminDashboard, NotificationBell, RegisterPage, and AdminLoginPage function cleanly', async () => {
    api.get.mockImplementation((url) => {
      if (url.includes('/admin/dashboard')) {
        return Promise.resolve({
          data: {
            data: {
              cards: { totalUsers: 2, totalApplications: 1, pending: 1, approved: 0, rejected: 0, approvalRate: 0 },
              recentUsers: [{ _id: 'u1', name: 'Priya', email: 'priya@example.com', role: 'user', createdAt: new Date().toISOString() }],
              recentDecisions: [{
                _id: 'log1',
                action: 'ADMIN_DECISION',
                targetId: SAMPLE_APP._id,
                adminId: { name: 'Admin' },
                details: { previousStatus: 'pending_review', newStatus: 'info_requested', adminNote: 'Verify income.' },
                createdAt: new Date().toISOString(),
              }],
            },
          },
        })
      }
      if (url.includes('/admin/applications')) {
        return Promise.resolve({ data: { data: [SAMPLE_APP] } })
      }
      if (url.includes('/notifications/my')) {
        return Promise.resolve({
          data: { data: [{ _id: 'n1', title: 'Info Requested', message: 'Check application.', read: false, applicationId: SAMPLE_APP._id }] },
        })
      }
      return Promise.resolve({ data: { data: null } })
    })

    renderRouted(<AdminDashboard />, { user: { name: 'Admin', role: 'admin' }, loading: false })
    await waitFor(() => expect(screen.getByText('Audit History')).toBeInTheDocument())

    renderRouted(<NotificationBell />, { user: { name: 'Priya', role: 'user' }, loading: false })
    const bellBtn = screen.getByRole('button', { name: 'Notifications' })
    await waitFor(() => expect(within(bellBtn).getByText('1')).toBeInTheDocument())
    fireEvent.click(bellBtn)
    expect(screen.getAllByText('Info Requested').length).toBeGreaterThanOrEqual(1)

    const regMock = vi.fn().mockResolvedValueOnce({ name: 'New User', role: 'user' })
    renderRouted(<RegisterPage />, { user: null, loading: false, register: regMock })
    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'New User' } })
    fireEvent.change(screen.getByLabelText(/Email address/i), { target: { value: 'new@example.com' } })
    fireEvent.change(screen.getByLabelText(/Password/i), { target: { value: 'Secret123' } })
    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }))
    await waitFor(() => expect(regMock).toHaveBeenCalledWith('New User', 'new@example.com', 'Secret123'))
    cleanup()

    const adminLoginMock = vi.fn().mockResolvedValueOnce({ name: 'User', role: 'user' })
    renderRouted(<AdminLoginPage />, { user: null, loading: false, login: adminLoginMock })
    fireEvent.change(screen.getByLabelText(/Admin Email/i), { target: { value: 'user@example.com' } })
    fireEvent.change(screen.getByLabelText(/Password/i), { target: { value: 'Secret123' } })
    fireEvent.click(screen.getByRole('button', { name: /Sign In as Admin/i }))
    await waitFor(() => expect(screen.getByText(/Access denied/i)).toBeInTheDocument())
  })
})
