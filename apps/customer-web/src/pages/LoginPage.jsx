import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, ShieldCheck, CheckCircle2, Lock } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'

export default function LoginPage() {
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
      toast.success('Signed in to CreditWise')
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="cw-auth-split">
      <aside className="cw-auth-aside">
        <Link to="/" className="cw-brand" style={{ padding: 0 }}>
          <div className="cw-brand-mark" style={{ background: '#2563EB' }}>CW</div>
          <div>
            <span className="cw-brand-name" style={{ color: '#FFFFFF' }}>CreditWise</span>
            <span className="cw-brand-sub" style={{ color: '#98A2B3' }}>Customer Banking Portal</span>
          </div>
        </Link>

        <div style={{ maxWidth: 420 }}>
          <span className="cw-badge cw-badge-info" style={{ marginBottom: 16 }}>Protected Session</span>
          <h2 style={{ fontSize: '1.875rem', fontWeight: 700, lineHeight: 1.2 }}>
            Track underwriting milestones with full clarity.
          </h2>
          <p style={{ marginTop: 14, color: '#CBD5E1', fontSize: '0.95rem', lineHeight: 1.6 }}>
            Access live status updates, upload supporting verification documents, and respond to underwriter inquiries securely.
          </p>

          <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              'Dedicated customer authentication with isolated session tokens',
              'Server-calculated DTI and affordability checks',
              'Every lending decision reviewed by human specialists',
            ].map((item) => (
              <div key={item} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: '0.875rem', color: '#E4E7EC' }}>
                <CheckCircle2 size={16} style={{ color: '#12B76A', flexShrink: 0 }} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', color: '#98A2B3' }}>
          <Lock size={14} /> Bank-grade JWT &amp; RBAC verification enforced on API
        </div>
      </aside>

      <main className="cw-auth-main">
        <div className="cw-auth-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
            <Link to="/" className="cw-brand" style={{ padding: 0 }}>
              <div className="cw-brand-mark">CW</div>
              <div>
                <span className="cw-brand-name">CreditWise</span>
                <span className="cw-brand-sub">Customer Portal</span>
              </div>
            </Link>
            <ShieldCheck size={20} style={{ color: 'var(--cw-success-solid)' }} aria-hidden="true" />
          </div>

          <h1 className="cw-page-title" style={{ fontSize: '1.375rem' }}>Sign in to your account</h1>
          <p className="cw-page-sub">Manage loan applications, track decisions, and upload documents.</p>

          {error && (
            <div className="cw-alert cw-alert-danger" role="alert" style={{ marginTop: 16 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="cw-field">
              <label htmlFor="login-email" className="cw-label">Email address</label>
              <input
                id="login-email"
                type="email"
                className="cw-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="cw-field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label htmlFor="login-password" className="cw-label">Password</label>
                <Link to="/forgot-password" style={{ fontSize: '0.78rem', color: 'var(--cw-primary)', fontWeight: 600 }}>
                  Forgot password?
                </Link>
              </div>
              <div className="cw-input-wrap">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="cw-input cw-input-with-suffix"
                  placeholder="Enter your password"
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

            <button id="login-submit" type="submit" className="cw-btn cw-btn-primary cw-btn-block" disabled={submitting} style={{ marginTop: 4 }}>
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="cw-page-sub" style={{ marginTop: 22, textAlign: 'center' }}>
            New to CreditWise?{' '}
            <Link to="/register" style={{ color: 'var(--cw-primary)', fontWeight: 600 }}>Create account</Link>
          </p>
        </div>
      </main>
    </div>
  )
}
