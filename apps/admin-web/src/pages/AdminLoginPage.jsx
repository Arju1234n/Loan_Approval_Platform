import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ShieldCheck, Eye, EyeOff, Lock, CheckCircle2 } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

export default function AdminLoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login(email, password)
      toast.success('Authenticated to Underwriting Console')
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="cw-auth-split">
      <aside className="cw-auth-aside">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="ops-brand-mark"><ShieldCheck size={18} /></div>
          <div>
            <p style={{ fontWeight: 700, fontSize: '1.05rem', color: '#FFFFFF' }}>CreditWise Operations</p>
            <p style={{ fontSize: '0.75rem', color: '#98A2B3' }}>Enterprise Underwriting Suite</p>
          </div>
        </div>

        <div style={{ maxWidth: 420 }}>
          <span className="cw-badge cw-badge-info" style={{ marginBottom: 16 }}>Restricted Access</span>
          <h2 style={{ fontSize: '1.875rem', fontWeight: 700, lineHeight: 1.2 }}>
            Banking underwriting, audit governance, and risk analytics.
          </h2>
          <p style={{ marginTop: 14, color: '#CBD5E1', fontSize: '0.94rem', lineHeight: 1.6 }}>
            Isolated operations environment with server-enforced administrator RBAC, immutable decision ledgers, and calibrated ML decision support.
          </p>

          <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              'Automatic JWT expiration & dedicated cw_admin_token isolation',
              'Mandatory written rationale required on every lending decision',
              'Append-only AdminLog audit trail enforced at database layer',
            ].map((item) => (
              <div key={item} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: '0.86rem', color: '#E4E7EC' }}>
                <CheckCircle2 size={16} style={{ color: '#12B76A', flexShrink: 0 }} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', color: '#98A2B3' }}>
          <Lock size={14} /> Customer accounts are automatically blocked from admin endpoints
        </div>
      </aside>

      <main className="cw-auth-main">
        <div className="cw-auth-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div className="ops-brand-mark"><ShieldCheck size={18} /></div>
            <div>
              <p style={{ fontWeight: 700, color: 'var(--cw-heading)' }}>CreditWise Operations</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--cw-text-muted)' }}>Restricted Underwriting Portal</p>
            </div>
          </div>

          <h1 className="cw-page-title" style={{ fontSize: '1.375rem' }}>Administrator Sign In</h1>
          <p className="cw-page-sub">Authorized staff only. Sessions expire automatically on JWT timeout.</p>

          {error && (
            <div className="cw-alert cw-alert-danger" role="alert" style={{ marginTop: 16 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="cw-field">
              <label htmlFor="admin-email" className="cw-label">Corporate Email</label>
              <input
                id="admin-email"
                type="email"
                className="cw-input"
                placeholder="admin@creditwise.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="username"
              />
            </div>

            <div className="cw-field">
              <label htmlFor="admin-password" className="cw-label">Password</label>
              <div className="cw-input-wrap">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  className="cw-input cw-input-with-suffix"
                  placeholder="Enter administrator password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="cw-input-suffix-btn"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {import.meta.env.DEV && !import.meta.env.VITEST && (
              <button
                type="button"
                className="cw-btn cw-btn-secondary cw-btn-sm cw-btn-block"
                onClick={() => {
                  setEmail('admin@creditwise.com')
                  setPassword('Admin@123')
                }}
              >
                Fill Seeded Dev Admin (admin@creditwise.com)
              </button>
            )}

            <button id="admin-login-submit" type="submit" className="cw-btn cw-btn-navy cw-btn-block" disabled={submitting}>
              {submitting ? 'Verifying Credentials...' : 'Sign In to Operations'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}
