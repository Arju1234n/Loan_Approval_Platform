import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, CheckCircle2, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    setSubmitting(true)
    try {
      await register(name, email, password)
      toast.success('Account created successfully')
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
            <span className="cw-brand-sub" style={{ color: '#98A2B3' }}>Customer Onboarding</span>
          </div>
        </Link>

        <div style={{ maxWidth: 420 }}>
          <span className="cw-badge cw-badge-success" style={{ marginBottom: 16 }}>Guided Onboarding</span>
          <h2 style={{ fontSize: '1.875rem', fontWeight: 700, lineHeight: 1.2 }}>
            Start your loan application with transparent terms.
          </h2>
          <p style={{ marginTop: 14, color: '#CBD5E1', fontSize: '0.95rem', lineHeight: 1.6 }}>
            Set up your personal borrower account in seconds to preview affordability, upload verification documents, and follow every decision step.
          </p>

          <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              'Interactive 4-step loan application with review summary',
              'Live estimated EMI & Debt-to-Income preview',
              'Instant in-app notifications on underwriter updates',
            ].map((item) => (
              <div key={item} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: '0.875rem', color: '#E4E7EC' }}>
                <CheckCircle2 size={16} style={{ color: '#12B76A', flexShrink: 0 }} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p style={{ fontSize: '0.8rem', color: '#98A2B3' }}>Customer roles are strictly scoped for least-privilege access.</p>
      </aside>

      <main className="cw-auth-main">
        <div className="cw-auth-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
            <Link to="/" className="cw-brand" style={{ padding: 0 }}>
              <div className="cw-brand-mark">CW</div>
              <div>
                <span className="cw-brand-name">CreditWise</span>
                <span className="cw-brand-sub">Customer Onboarding</span>
              </div>
            </Link>
            <ShieldCheck size={20} style={{ color: 'var(--cw-primary)' }} aria-hidden="true" />
          </div>

          <h1 className="cw-page-title" style={{ fontSize: '1.375rem' }}>Create your account</h1>
          <p className="cw-page-sub">Start an application and track underwriting decisions in one place.</p>

          {error && (
            <div className="cw-alert cw-alert-danger" role="alert" style={{ marginTop: 16 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="cw-field">
              <label htmlFor="reg-name" className="cw-label">Full Name</label>
              <input
                id="reg-name"
                type="text"
                className="cw-input"
                placeholder="Asha Mehta"
                value={name}
                onChange={(e) => setName(e.target.value)}
                minLength={2}
                required
                autoComplete="name"
              />
            </div>
            <div className="cw-field">
              <label htmlFor="reg-email" className="cw-label">Email address</label>
              <input
                id="reg-email"
                type="email"
                className="cw-input"
                placeholder="asha@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
            <div className="cw-field">
              <label htmlFor="reg-password" className="cw-label">Password</label>
              <div className="cw-input-wrap">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  className="cw-input cw-input-with-suffix"
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  required
                  autoComplete="new-password"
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
              <span className="cw-field-hint">Use at least 6 characters (12+ recommended).</span>
            </div>

            <button id="reg-submit" type="submit" className="cw-btn cw-btn-primary cw-btn-block" disabled={submitting} style={{ marginTop: 4 }}>
              {submitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="cw-page-sub" style={{ marginTop: 22, textAlign: 'center' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--cw-primary)', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </main>
    </div>
  )
}
