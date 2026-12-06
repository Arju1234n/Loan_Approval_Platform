import { Suspense, lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import AppShell from './layouts/AppShell'
import ProtectedRoute from './routes/ProtectedRoute'
import GuestRoute from './routes/GuestRoute'
import PageLoader from './components/PageLoader'

const LandingPage = lazy(() => import('./features/landing/pages/LandingPage'))
const LoginPage = lazy(() => import('./features/auth/pages/LoginPage'))
const AdminLoginPage = lazy(() => import('./features/auth/pages/AdminLoginPage'))
const RegisterPage = lazy(() => import('./features/auth/pages/RegisterPage'))
const HomePage = lazy(() => import('./features/dashboard/pages/HomePage'))
const ApplyPage = lazy(() => import('./features/loan/pages/ApplyPage'))
const ApplicationDetailsPage = lazy(() => import('./features/loan/pages/ApplicationDetailsPage'))
const ResultPage = lazy(() => import('./features/loan/pages/ResultPage'))
const HistoryPage = lazy(() => import('./features/loan/pages/HistoryPage'))
const ProfilePage = lazy(() => import('./features/profile/pages/ProfilePage'))
const AdminDashboard = lazy(() => import('./features/admin/pages/AdminDashboard'))
const ApplicationReviewPage = lazy(() => import('./features/admin/pages/ApplicationReviewPage'))
const AnalyticsPage = lazy(() => import('./features/analytics/pages/AnalyticsPage'))
const NotFoundPage = lazy(() => import('./components/NotFoundPage'))

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* ── Public User Landing ── */}
        <Route path="/" element={<LandingPage />} />

        {/* ── User Auth Routes ── */}
        <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />

        {/* ── Separate Admin Auth Route ── */}
        <Route path="/admin/login" element={<GuestRoute><AdminLoginPage /></GuestRoute>} />

        {/* ── User Portal Routes ── */}
        <Route element={<ProtectedRoute userOnly><AppShell /></ProtectedRoute>}>
          <Route path="/dashboard" element={<HomePage />} />
          <Route path="/apply" element={<ApplyPage />} />
          <Route path="/applications/:id" element={<ApplicationDetailsPage />} />
          <Route path="/result/:id" element={<ResultPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>

        {/* ── Separate Admin Portal Routes ── */}
        <Route element={<ProtectedRoute adminOnly><AppShell /></ProtectedRoute>}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/applications/:id" element={<ApplicationReviewPage />} />
          <Route path="/admin/analytics" element={<AnalyticsPage />} />
          <Route path="/admin/profile" element={<ProfilePage />} />
        </Route>

        {/* ── 404 Not Found ── */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
