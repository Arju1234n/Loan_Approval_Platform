import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Lock, Mail, CheckCircle2, ArrowRight } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import Logo from '../components/Logo'
import Button from '../components/Button'
import { FormField, Input } from '../components/FormField'

const TRUST_HIGHLIGHTS = [
  'Secure account access',
  'Transparent application tracking',
  'Human-reviewed lending decisions',
]

function BrandShieldMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2.5L4 6V11.5C4 16.55 7.41 21.15 12 22.5C16.59 21.15 20 16.55 20 11.5V6L12 2.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M9 12.2L11.2 14.4L15.5 9.8"
        stroke="#12B76A"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function BankingAbstractVisual() {
  return (
    <div className="cw-login-visual" aria-hidden="true">
      <svg viewBox="0 0 420 180" width="100%" height="auto" fill="none" role="presentation">
        <defs>
          <linearGradient id="cwArcGrad" x1="24" y1="146" x2="396" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#12B76A" />
          </linearGradient>
          <linearGradient id="cwAreaFill" x1="24" y1="34" x2="24" y2="160" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Subtle geometric coordinate grid */}
        <path d="M24 44H396M24 88H396M24 132H396" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 5" />
        <path d="M116 20V160M210 20V160M304 20V160" stroke="rgba(255,255,255,0.05)" strokeDasharray="3 5" />

        {/* Architectural ledger bars */}
        <rect x="44" y="102" width="28" height="44" rx="5" fill="rgba(255,255,255,0.07)" />
        <rect x="136" y="84" width="28" height="62" rx="5" fill="rgba(255,255,255,0.09)" />
        <rect x="228" y="64" width="28" height="82" rx="5" fill="rgba(37,99,235,0.28)" />
        <rect x="320" y="40" width="28" height="106" rx="5" fill="rgba(18,183,106,0.24)" />

        {/* Area & progressive path */}
        <path
          d="M28 138C92 128 138 106 204 86C268 67 316 54 392 32V156H28V138Z"
          fill="url(#cwAreaFill)"
        />
        <path
          d="M28 138C92 128 138 106 204 86C268 67 316 54 392 32"
          stroke="url(#cwArcGrad)"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Milestone nodes */}
        <circle cx="58" cy="132" r="5" fill="#101828" stroke="#2563EB" strokeWidth="2.5" />
        <circle cx="150" cy="103" r="5" fill="#101828" stroke="#2563EB" strokeWidth="2.5" />
        <circle cx="242" cy="75" r="5.5" fill="#101828" stroke="#3B82F6" strokeWidth="2.5" />
        <circle cx="334" cy="49" r="6" fill="#12B76A" stroke="#FFFFFF" strokeWidth="2" />
      </svg>
    </div>
  )
}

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
    const trimmedEmail = email.trim()
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }
    if (!password) {
      setError('Please enter your password.')
      return
    }

    setSubmitting(true)
    try {
      await login(trimmedEmail, password)
      toast.success('Signed in to CreditWise')
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="cw-login-shell">
      {/* Left Branding Pane (~50%) */}
      <aside className="cw-login-brand-pane" aria-label="CreditWise overview">
        <div>
          <Link to="/" aria-label="CreditWise Home">
            <Logo dark markColor="blue" />
          </Link>
        </div>

        <div className="cw-login-brand-content">
          <div>
            <h2 className="cw-login-brand-title">
              Your financial journey, made simpler.
            </h2>
            <p className="cw-login-brand-sub">
              Apply for loans, track your application and stay informed at every step.
            </p>
          </div>

          <BankingAbstractVisual />
        </div>

        <ul className="cw-login-trust-list">
          {TRUST_HIGHLIGHTS.map((item) => (
            <li key={item} className="cw-login-trust-item">
              <CheckCircle2 size={16} style={{ color: '#12B76A', flexShrink: 0 }} aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </aside>

      {/* Right Login Form Pane (~50%) */}
      <main className="cw-login-form-pane">
        <div className="cw-login-panel">
          <Link to="/" className="cw-login-mark-desktop" aria-label="CreditWise Home">
            <BrandShieldMark />
          </Link>

          <Link to="/" className="cw-login-mobile-brand" aria-label="CreditWise Home">
            <Logo />
          </Link>

          <h1 className="cw-login-heading">Welcome back</h1>
          <p className="cw-login-desc">Sign in to continue to your account.</p>

          {error && (
            <div className="cw-alert cw-alert-danger" role="alert" style={{ marginTop: 18 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="cw-login-form" noValidate>
            <FormField id="login-email" label="Email address">
              <Input
                id="login-email"
                type="email"
                className="cw-login-input"
                prefix={<Mail size={15} />}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </FormField>

            <FormField
              id="login-password"
              label="Password"
              action={(
                <Link to="/forgot-password" style={{ fontSize: '0.8125rem', color: '#2563EB', fontWeight: 600 }}>
                  Forgot password?
                </Link>
              )}
            >
              <Input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                className="cw-login-input"
                prefix={<Lock size={15} />}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                suffix={(
                  <button
                    type="button"
                    className="cw-input-suffix-btn"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                )}
              />
            </FormField>

            <Button id="login-submit" type="submit" block loading={submitting} className="cw-login-submit">
              {submitting ? 'Signing In...' : 'Sign In'}
            </Button>
          </form>

          <div className="cw-login-divider">
            <span>New to CreditWise?</span>
          </div>

          <Link to="/register" className="cw-login-register-link">
            <span>Create borrower account</span>
            <ArrowRight size={15} style={{ marginLeft: 6 }} aria-hidden="true" />
          </Link>
        </div>
      </main>
    </div>
  )
}
