import { useEffect, useRef, useState } from 'react'
import { Outlet, NavLink, Link, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, FileSearch, Users, BarChart3, ScrollText, Settings,
  LogOut, PanelLeftClose, PanelLeftOpen, Search, Menu, Bell, ChevronDown, ArrowRight,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { ENDPOINTS } from '../shared/contracts'
import { formatINR } from '../shared/utils'
import api from '../services/api'
import { useAuth } from '../hooks/useAuth'
import Logo from '../components/Logo'
import Breadcrumb from '../components/Breadcrumb'
import StatusBadge from '../components/StatusBadge'

const OPS_LINKS = [
  { to: '/',             label: 'Executive Dashboard', icon: LayoutDashboard, end: true },
  { to: '/underwriting', label: 'Loan Underwriting',   icon: FileSearch, hasQueueBadge: true },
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
  const [queueOpen, setQueueOpen] = useState(false)
  const [globalSearch, setGlobalSearch] = useState('')
  const [pendingCount, setPendingCount] = useState(0)
  const [recentQueue, setRecentQueue] = useState([])
  const topbarMenusRef = useRef(null)

  const segment = location.pathname.split('/').filter(Boolean)[0] || ''
  const crumbTitle = CRUMB_MAP[segment] || 'Operations'

  useEffect(() => {
    let active = true
    api.get(ENDPOINTS.ADMIN.DASHBOARD)
      .then(({ data }) => {
        if (!active) return
        setPendingCount(data?.data?.cards?.pending || 0)
        setRecentQueue((data?.data?.recentApplications || []).slice(0, 4))
      })
      .catch(() => {})
    return () => { active = false }
  }, [location.pathname])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false)
        setMenuOpen(false)
        setQueueOpen(false)
      }
    }
    const onMouseDown = (e) => {
      if (topbarMenusRef.current && !topbarMenusRef.current.contains(e.target)) {
        setMenuOpen(false)
        setQueueOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onMouseDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onMouseDown)
    }
  }, [])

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
            <Logo subtitle="Underwriting Suite" dark compact={collapsed} />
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
          {OPS_LINKS.map(({ to, label, icon: Icon, end, hasQueueBadge }) => (
            <NavLink
              key={to}
              to={to}
              end={Boolean(end)}
              title={label}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `ops-nav-link${isActive ? ' active' : ''}`}
            >
              <span className="ops-nav-link-inner">
                <Icon size={17} style={{ flexShrink: 0 }} />
                {!collapsed && <span>{label}</span>}
              </span>
              {!collapsed && hasQueueBadge && pendingCount > 0 && (
                <span className="ops-nav-pill">{pendingCount}</span>
              )}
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
              <span className="ops-nav-link-inner">
                <Icon size={17} style={{ flexShrink: 0 }} />
                {!collapsed && <span>{label}</span>}
              </span>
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
            <span className="ops-nav-link-inner">
              <LogOut size={16} style={{ flexShrink: 0 }} />
              {!collapsed && <span>Sign Out</span>}
            </span>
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

            <Breadcrumb
              ariaLabel="Admin breadcrumbs"
              items={[
                { label: 'Operations', to: '/' },
                { label: crumbTitle },
              ]}
            />

            <form onSubmit={handleGlobalSearch} className="ops-search-form">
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

          <div ref={topbarMenusRef} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="cw-btn cw-btn-secondary cw-btn-sm"
                aria-label={`Pending review applications (${pendingCount})`}
                aria-expanded={queueOpen}
                aria-haspopup="menu"
                onClick={() => { setQueueOpen((q) => !q); setMenuOpen(false) }}
              >
                <Bell size={15} />
                <span>Queue</span>
                {pendingCount > 0 && <span className="cw-badge cw-badge-warn">{pendingCount}</span>}
              </button>

              {queueOpen && (
                <div className="cw-popover" role="menu">
                  <div className="cw-row-between" style={{ padding: '6px 10px 10px', borderBottom: '1px solid var(--cw-border-subtle)' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--cw-heading)' }}>
                      Underwriting Queue Alerts
                    </span>
                    <span className="cw-badge cw-badge-warn">{pendingCount} pending</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 6 }}>
                    {recentQueue.length === 0 ? (
                      <p className="cw-field-hint" style={{ padding: '12px 10px', textAlign: 'center' }}>
                        No recent queue items.
                      </p>
                    ) : recentQueue.map((item) => (
                      <Link
                        key={item._id}
                        to={`/underwriting/${item._id}`}
                        onClick={() => setQueueOpen(false)}
                        className="ops-dropdown-item cw-row-between"
                        style={{ padding: '8px 10px' }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--cw-heading)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {item.userId?.name || `#${item._id.slice(-8).toUpperCase()}`}
                          </p>
                          <p className="cw-field-hint cw-tabular">{item.loanPurpose} &middot; {formatINR(item.loanAmount)}</p>
                        </div>
                        <StatusBadge status={item.status} />
                      </Link>
                    ))}
                  </div>
                  <Link
                    to="/underwriting?status=pending_review"
                    onClick={() => setQueueOpen(false)}
                    className="cw-btn cw-btn-ghost cw-btn-sm cw-btn-block"
                    style={{ marginTop: 6, borderTop: '1px solid var(--cw-border-subtle)', paddingTop: 10 }}
                  >
                    Open Full Pending Queue <ArrowRight size={13} />
                  </Link>
                </div>
              )}
            </div>

            <div className="ops-profile-menu">
              <button
                type="button"
                className="cw-btn cw-btn-secondary cw-btn-sm"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                onClick={() => { setMenuOpen((o) => !o); setQueueOpen(false) }}
              >
                <span style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--cw-navy)', color: '#fff', fontSize: '0.7rem', fontWeight: 700, display: 'grid', placeItems: 'center' }}>
                  {user?.name?.[0]?.toUpperCase() || 'A'}
                </span>
                <span>{user?.name || 'Admin'}</span>
                <ChevronDown size={14} />
              </button>

              {menuOpen && (
                <div className="ops-dropdown" role="menu">
                  <div style={{ padding: '6px 10px 10px', borderBottom: '1px solid var(--cw-border-subtle)', marginBottom: 4 }}>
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

        <main className="ops-main-content cw-enter">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
