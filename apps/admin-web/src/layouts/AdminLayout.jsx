import { useEffect, useState } from 'react'
import { Outlet, NavLink, Link, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, FileSearch, Users, BarChart3, ScrollText, Settings,
  LogOut, PanelLeftClose, PanelLeftOpen, Search, Menu, Bell, ChevronDown, ChevronRight,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { ENDPOINTS } from '@creditwise/api-contracts'
import api from '../services/api'
import { useAuth } from '../hooks/useAuth'

const OPS_LINKS = [
  { to: '/',             label: 'Executive Dashboard', icon: LayoutDashboard, end: true },
  { to: '/underwriting', label: 'Loan Underwriting',   icon: FileSearch },
  { to: '/applicants',   label: 'Applicants',          icon: Users },
]

const GOV_LINKS = [
  { to: '/analytics',  label: 'Analytics & Fairness', icon: BarChart3 },
  { to: '/audit-logs', label: 'Audit Logs',           icon: ScrollText },
  { to: '/settings',   label: 'System Settings',      icon: Settings },
]

const CRUMB_MAP = {
  '': 'Executive Dashboard',
  underwriting: 'Loan Underwriting',
  applicants: 'Applicant Management',
  analytics: 'Analytics & Fairness',
  'audit-logs': 'Immutable Audit Logs',
  settings: 'System Settings',
}

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [globalSearch, setGlobalSearch] = useState('')
  const [pendingCount, setPendingCount] = useState(0)

  const segment = location.pathname.split('/').filter(Boolean)[0] || ''
  const crumbTitle = CRUMB_MAP[segment] || 'Operations'

  useEffect(() => {
    let active = true
    api.get(ENDPOINTS.ADMIN.DASHBOARD)
      .then(({ data }) => {
        if (active) setPendingCount(data?.data?.cards?.pending || 0)
      })
      .catch(() => {})
    return () => { active = false }
  }, [location.pathname])

  const handleGlobalSearch = (e) => {
    e.preventDefault()
    const q = globalSearch.trim()
    navigate(q ? `/underwriting?search=${encodeURIComponent(q)}` : '/underwriting')
  }

  const handleLogout = async () => {
    await logout()
    toast.success('Admin session ended')
    navigate('/login')
  }

  return (
    <div className={`ops-shell${collapsed ? ' collapsed' : ''}`}>
      <div
        className={`ops-backdrop${mobileOpen ? ' mobile-open' : ''}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      <aside className={`ops-sidebar${mobileOpen ? ' mobile-open' : ''}`} aria-label="Operations navigation">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <Link to="/" className="ops-brand" onClick={() => setMobileOpen(false)}>
            <div className="ops-brand-mark">CW</div>
            {!collapsed && (
              <div>
                <p style={{ fontWeight: 700, fontSize: '0.96rem', color: '#FFFFFF', lineHeight: 1.2 }}>CreditWise Ops</p>
                <p style={{ fontSize: '0.7rem', color: '#98A2B3' }}>Underwriting Suite</p>
              </div>
            )}
          </Link>
          <button
            type="button"
            className="cw-btn cw-btn-ghost cw-btn-sm"
            style={{ color: '#D0D5DD', padding: 6 }}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setCollapsed((c) => !c)}
          >
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>
        </div>

        <nav className="ops-nav" aria-label="Admin sections">
          {!collapsed && <p className="ops-nav-section">Underwriting Ops</p>}
          {OPS_LINKS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={Boolean(end)}
              title={label}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `ops-nav-link${isActive ? ' active' : ''}`}
            >
              <Icon size={17} style={{ flexShrink: 0 }} />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}

          {!collapsed && <p className="ops-nav-section" style={{ marginTop: 14 }}>Governance &amp; System</p>}
          {GOV_LINKS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              title={label}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `ops-nav-link${isActive ? ' active' : ''}`}
            >
              <Icon size={17} style={{ flexShrink: 0 }} />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        <div style={{ borderTop: '1px solid var(--cw-ops-sidebar-border)', paddingTop: 12 }}>
          <button
            type="button"
            className="ops-nav-link"
            style={{ background: 'transparent', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer' }}
            onClick={handleLogout}
          >
            <LogOut size={16} style={{ flexShrink: 0 }} />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      <div className="ops-main-col">
        <header className="ops-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flex: 1, minWidth: 0 }}>
            <button
              type="button"
              className="cw-btn cw-btn-ghost cw-btn-sm ops-mobile-only"
              aria-label="Toggle mobile menu"
              onClick={() => setMobileOpen((m) => !m)}
            >
              <Menu size={18} />
            </button>

            <nav className="cw-breadcrumbs" aria-label="Admin breadcrumbs" style={{ whiteSpace: 'nowrap' }}>
              <Link to="/">Operations</Link>
              <ChevronRight size={14} aria-hidden="true" />
              <span className="cw-crumb-current">{crumbTitle}</span>
            </nav>

            <form onSubmit={handleGlobalSearch} style={{ maxWidth: 360, width: '100%', marginLeft: 'auto' }}>
              <div className="cw-input-wrap">
                <span className="cw-input-prefix"><Search size={15} /></span>
                <input
                  aria-label="Global underwriting search"
                  className="cw-input cw-input-with-prefix"
                  placeholder="Search applicant name, email, or ID..."
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                />
              </div>
            </form>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Link
              to="/underwriting?status=pending_review"
              className="cw-btn cw-btn-secondary cw-btn-sm"
              aria-label={`Pending review applications (${pendingCount})`}
              style={{ position: 'relative' }}
            >
              <Bell size={15} />
              <span>Queue</span>
              {pendingCount > 0 && <span className="cw-badge cw-badge-warn">{pendingCount}</span>}
            </Link>

            <div className="ops-profile-menu">
              <button
                type="button"
                className="cw-btn cw-btn-secondary cw-btn-sm"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                onClick={() => setMenuOpen((o) => !o)}
              >
                <span style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--cw-navy)', color: '#fff', fontSize: '0.7rem', fontWeight: 700, display: 'grid', placeItems: 'center' }}>
                  {user?.name?.[0]?.toUpperCase() || 'A'}
                </span>
                <span>{user?.name || 'Admin'}</span>
                <ChevronDown size={14} />
              </button>

              {menuOpen && (
                <div className="ops-dropdown" role="menu">
                  <div style={{ padding: '6px 10px 10px', borderBottom: '1px solid var(--cw-border)', marginBottom: 4 }}>
                    <p style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--cw-heading)' }}>{user?.name}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--cw-text-muted)' }}>{user?.email}</p>
                  </div>
                  <Link to="/settings" role="menuitem" className="ops-dropdown-item" onClick={() => setMenuOpen(false)}>
                    <Settings size={14} /> System Settings
                  </Link>
                  <button type="button" role="menuitem" className="ops-dropdown-item" style={{ color: 'var(--cw-danger)' }} onClick={handleLogout}>
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="ops-main-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
