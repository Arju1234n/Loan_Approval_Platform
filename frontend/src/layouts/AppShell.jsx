import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom'
import {
  LayoutDashboard, FilePlus, History, User, BarChart2,
  ShieldCheck, LogOut, CreditCard, ChevronRight, Cpu,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import NotificationBell from '../components/NotificationBell'
import toast from 'react-hot-toast'
import './AppShell.css'

const USER_LINKS = [
  { to: '/dashboard', label: 'Dashboard',  icon: LayoutDashboard },
  { to: '/apply',     label: 'Apply Loan', icon: FilePlus },
  { to: '/history',   label: 'My History', icon: History },
  { to: '/profile',   label: 'Profile',    icon: User },
]

const ADMIN_LINKS = [
  { to: '/admin',           label: 'Admin Panel', icon: ShieldCheck, end: true },
  { to: '/admin/analytics', label: 'Analytics',   icon: BarChart2 },
  { to: '/admin/profile',   label: 'Profile',     icon: User },
]

export default function AppShell() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const isAdmin = user?.role === 'admin'
  const links = isAdmin ? ADMIN_LINKS : USER_LINKS

  const handleLogout = async () => {
    const redirectTarget = isAdmin ? '/admin/login' : '/login'
    await logout()
    toast.success('Logged out successfully')
    navigate(redirectTarget)
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <Link to={isAdmin ? '/admin' : '/'} className="sidebar-brand">
          <div className="sidebar-brand-icon">
            <CreditCard size={17} strokeWidth={2.5} />
          </div>
          <div className="sidebar-brand-text">
            <span className="sidebar-brand-name">CreditWise</span>
            <span className="sidebar-brand-sub">{isAdmin ? 'Admin Portal' : 'Applicant Portal'}</span>
          </div>
        </Link>

        <nav className="sidebar-nav" aria-label={isAdmin ? 'Admin navigation' : 'User navigation'}>
          <p className="nav-label">{isAdmin ? 'Administration' : 'Main Menu'}</p>
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={Boolean(end)}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              <Icon size={17} />
              <span>{label}</span>
              {isAdmin
                ? <span className="nav-ai-badge">ADMIN</span>
                : <ChevronRight size={13} className="nav-chevron" />}
            </NavLink>
          ))}

          <div style={{ marginTop: 'auto', paddingTop: 20 }}>
            <div className="nav-link" style={{ cursor: 'default', opacity: 0.85 }}>
              <Cpu size={15} style={{ color: 'var(--brand-light)' }} />
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Local ML Engine</span>
            </div>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="user-card">
            <div className="avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <div style={{ minWidth: 0 }}>
              <p className="user-name">{user?.name}</p>
              <p className="user-role">{user?.role}</p>
            </div>
          </div>
          <button type="button" className="logout-btn" onClick={handleLogout}>
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="topbar-left">
            <span className="topbar-pill">
              {isAdmin ? 'Underwriting Administration Console' : 'Decision Support · Human Underwriting'}
            </span>
          </div>
          <div className="topbar-right">
            {!isAdmin && <NotificationBell />}
          </div>
        </header>
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
