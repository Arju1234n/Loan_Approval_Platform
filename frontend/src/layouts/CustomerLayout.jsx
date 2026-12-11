import { useEffect, useState } from 'react'
import { Outlet, NavLink, Link, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, FilePlus, Activity, History, FileUp,
  Bell, User, HelpCircle, LogOut, Menu, X, ShieldCheck, Calculator,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import Logo from '../components/Logo'
import Breadcrumb from '../components/Breadcrumb'
import NotificationBell from '../components/NotificationBell'

const PRIMARY_NAV = [
  { to: '/dashboard',   label: 'Overview',        icon: LayoutDashboard },
  { to: '/apply',       label: 'Apply for Loan',  icon: FilePlus },
  { to: '/status',      label: 'Status Tracker',  icon: Activity },
  { to: '/history',     label: 'Loan History',    icon: History },
  { to: '/calculators', label: 'EMI & Eligibility', icon: Calculator },
  { to: '/documents',   label: 'Documents',       icon: FileUp },
]

const ACCOUNT_NAV = [
  { to: '/notifications', label: 'Notifications',   icon: Bell },
  { to: '/profile',       label: 'Profile',         icon: User },
  { to: '/support',       label: 'Help & Support',  icon: HelpCircle },
]

const CRUMB_LABELS = {
  dashboard: 'Your Financial Overview',
  apply: 'Apply for a Loan',
  status: 'Application Tracking',
  history: 'Your Loan Applications',
  calculators: 'EMI & Eligibility Calculators',
  documents: 'Document Submission',
  notifications: 'Notifications',
  profile: 'Profile & Security',
  support: 'Help & Support',
  applications: 'Application Details',
  result: 'Application Details',
}

export default function CustomerLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const segment = location.pathname.split('/').filter(Boolean)[0] || 'dashboard'
  const crumbTitle = CRUMB_LABELS[segment] || 'Account'

  useEffect(() => {
    if (!mobileOpen) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mobileOpen])

  const handleLogout = async () => {
    await logout()
    toast.success('Signed out safely')
    navigate('/login')
  }

  return (
    <div className="cw-shell">
      <div
        className={`cw-sidebar-backdrop${mobileOpen ? ' open' : ''}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      <aside className={`cw-sidebar${mobileOpen ? ' open' : ''}`} aria-label="Customer sidebar">
        <div className="cw-row-between" style={{ flexWrap: 'nowrap' }}>
          <Link to="/dashboard" onClick={() => setMobileOpen(false)}>
            <Logo subtitle="Customer Banking" />
          </Link>
          <button
            type="button"
            className="cw-btn cw-btn-ghost cw-btn-sm cw-mobile-toggle"
            aria-label="Close navigation menu"
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="cw-nav" aria-label="Customer portal navigation">
          <p className="cw-nav-group-label">Lending</p>
          {PRIMARY_NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `cw-nav-link${isActive ? ' active' : ''}`}
            >
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}

          <p className="cw-nav-group-label" style={{ marginTop: 18 }}>Account &amp; Support</p>
          {ACCOUNT_NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `cw-nav-link${isActive ? ' active' : ''}`}
            >
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div style={{ borderTop: '1px solid var(--cw-border)', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Link
            to="/profile"
            onClick={() => setMobileOpen(false)}
            className="cw-card-muted"
            style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px' }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: 'var(--cw-navy)',
                color: '#FFFFFF',
                display: 'grid',
                placeItems: 'center',
                fontWeight: 700,
                fontSize: '0.82rem',
                flexShrink: 0,
              }}
            >
              {user?.name?.[0]?.toUpperCase() || 'C'}
            </div>
            <div style={{ minWidth: 0 }}>
              <p style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--cw-heading)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.name}
              </p>
              <p style={{ fontSize: '0.72rem', color: 'var(--cw-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.email}
              </p>
            </div>
          </Link>
          <button type="button" className="cw-btn cw-btn-secondary cw-btn-sm cw-btn-block" onClick={handleLogout}>
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </aside>

      <div className="cw-main-col">
        <header className="cw-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              type="button"
              className="cw-btn cw-btn-ghost cw-btn-sm cw-mobile-toggle"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={18} />
            </button>
            <Breadcrumb
              items={[
                { label: 'Customer Portal', to: '/dashboard' },
                { label: crumbTitle },
              ]}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="cw-badge cw-badge-neutral cw-topbar-badge">
              <ShieldCheck size={13} style={{ color: 'var(--cw-success-solid)' }} />
              Specialist Review
            </span>
            <Link to="/apply" className="cw-btn cw-btn-primary cw-btn-sm">
              <FilePlus size={14} /> Apply for Loan
            </Link>
            <NotificationBell />
          </div>
        </header>

        <main className="cw-main-content cw-enter">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
