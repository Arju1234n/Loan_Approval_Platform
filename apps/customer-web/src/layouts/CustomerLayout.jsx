import { useState } from 'react'
import { Outlet, NavLink, Link, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, FilePlus, Activity, History, FileUp,
  Bell, User, HelpCircle, LogOut, Menu, X, ShieldCheck, ChevronRight,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import NotificationBell from '../components/NotificationBell'

const PRIMARY_NAV = [
  { to: '/dashboard', label: 'Dashboard',      icon: LayoutDashboard },
  { to: '/apply',     label: 'Apply for Loan', icon: FilePlus },
  { to: '/status',    label: 'Status Tracker', icon: Activity },
  { to: '/history',   label: 'History',        icon: History },
  { to: '/documents', label: 'Documents',      icon: FileUp },
]

const ACCOUNT_NAV = [
  { to: '/notifications', label: 'Notifications',      icon: Bell },
  { to: '/profile',       label: 'Profile & Settings', icon: User },
  { to: '/support',       label: 'Help & Support',     icon: HelpCircle },
]

const CRUMB_LABELS = {
  dashboard: 'Overview',
  apply: 'New Loan Application',
  status: 'Application Tracker',
  history: 'Application History',
  documents: 'Document Vault',
  notifications: 'Notifications',
  profile: 'Profile & Settings',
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
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link to="/dashboard" className="cw-brand" onClick={() => setMobileOpen(false)}>
            <div className="cw-brand-mark">CW</div>
            <div>
              <span className="cw-brand-name">CreditWise</span>
              <span className="cw-brand-sub">Customer Banking</span>
            </div>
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

          <p className="cw-nav-group-label" style={{ marginTop: 18 }}>Account & Support</p>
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--cw-primary-soft)', border: '1px solid var(--cw-primary-border)', color: 'var(--cw-primary)', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: '0.85rem', flexShrink: 0 }}>
              {user?.name?.[0]?.toUpperCase() || 'C'}
            </div>
            <div style={{ minWidth: 0 }}>
              <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--cw-heading)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--cw-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</p>
            </div>
          </div>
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
            <nav className="cw-breadcrumbs" aria-label="Breadcrumb">
              <Link to="/dashboard">Customer Portal</Link>
              <ChevronRight size={14} aria-hidden="true" />
              <span className="cw-crumb-current">{crumbTitle}</span>
            </nav>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="cw-badge cw-badge-neutral" style={{ display: 'inline-flex' }}>
              <ShieldCheck size={13} style={{ color: 'var(--cw-success)' }} />
              Human Underwriting Verified
            </span>
            <Link to="/apply" className="cw-btn cw-btn-primary cw-btn-sm">
              <FilePlus size={14} /> Apply for Loan
            </Link>
            <NotificationBell />
          </div>
        </header>

        <main className="cw-main-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
