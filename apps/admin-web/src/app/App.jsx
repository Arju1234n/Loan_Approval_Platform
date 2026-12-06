import { Suspense, lazy } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import ProtectedRoute from '../routes/ProtectedRoute'
import GuestRoute from '../routes/GuestRoute'
import PageLoader from '../components/PageLoader'
import ErrorBoundary from '../components/ErrorBoundary'

const AdminLoginPage = lazy(() => import('../pages/AdminLoginPage'))
const ExecutiveDashboardPage = lazy(() => import('../pages/ExecutiveDashboardPage'))
const UnderwritingListPage = lazy(() => import('../pages/UnderwritingListPage'))
const UnderwritingDetailPage = lazy(() => import('../pages/UnderwritingDetailPage'))
const ApplicantsPage = lazy(() => import('../pages/ApplicantsPage'))
const AnalyticsPage = lazy(() => import('../pages/AnalyticsPage'))
const AuditLogsPage = lazy(() => import('../pages/AuditLogsPage'))
const SystemSettingsPage = lazy(() => import('../pages/SystemSettingsPage'))

export default function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/login" element={<GuestRoute><AdminLoginPage /></GuestRoute>} />

          <Route element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
            <Route path="/" element={<ExecutiveDashboardPage />} />
            <Route path="/underwriting" element={<UnderwritingListPage />} />
            <Route path="/underwriting/:id" element={<UnderwritingDetailPage />} />
            <Route path="/applicants" element={<ApplicantsPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/audit-logs" element={<AuditLogsPage />} />
            <Route path="/settings" element={<SystemSettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  )
}
