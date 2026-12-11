import { Suspense, lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import CustomerLayout from '../layouts/CustomerLayout'
import ProtectedRoute from '../routes/ProtectedRoute'
import GuestRoute from '../routes/GuestRoute'
import PageLoader from '../components/PageLoader'
import ErrorBoundary from '../components/ErrorBoundary'

const LandingPage = lazy(() => import('../pages/LandingPage'))
const LoginPage = lazy(() => import('../pages/LoginPage'))
const RegisterPage = lazy(() => import('../pages/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('../pages/ForgotPasswordPage'))
const DashboardPage = lazy(() => import('../pages/DashboardPage'))
const ApplyPage = lazy(() => import('../pages/ApplyPage'))
const StatusTrackingPage = lazy(() => import('../pages/StatusTrackingPage'))
const HistoryPage = lazy(() => import('../pages/HistoryPage'))
const ApplicationDetailsPage = lazy(() => import('../pages/ApplicationDetailsPage'))
const DocumentSubmissionPage = lazy(() => import('../pages/DocumentSubmissionPage'))
const NotificationsPage = lazy(() => import('../pages/NotificationsPage'))
const ProfilePage = lazy(() => import('../pages/ProfilePage'))
const HelpSupportPage = lazy(() => import('../pages/HelpSupportPage'))
const CalculatorsPage = lazy(() => import('../pages/CalculatorsPage'))
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'))

export default function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          <Route element={<ProtectedRoute><CustomerLayout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/apply" element={<ApplyPage />} />
            <Route path="/status" element={<StatusTrackingPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/applications/:id" element={<ApplicationDetailsPage />} />
            <Route path="/result/:id" element={<ApplicationDetailsPage />} />
            <Route path="/documents" element={<DocumentSubmissionPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/calculators" element={<CalculatorsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/support" element={<HelpSupportPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  )
}
