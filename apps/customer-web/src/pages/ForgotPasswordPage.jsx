import { useState } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, KeyRound } from 'lucide-react'
import toast from 'react-hot-toast'
import { ENDPOINTS } from '@creditwise/api-contracts'
import api from '../services/api'

export default function ForgotPasswordPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const urlToken = searchParams.get('token') || ''

  const [email, setEmail] = useState('')
  const [token, setToken] = useState(urlToken)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [mode, setMode] = useState(urlToken ? 'reset' : 'request')
  const [statusMessage, setStatusMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleRequestReset = async (e) => {
    e.preventDefault()
    setError('')
    setStatusMessage('')
    setSubmitting(true)
    try {
      const { data } = await api.post(ENDPOINTS.AUTH.FORGOT_PASSWORD, { email })
      setStatusMessage(data.message)
      toast.success('Reset instructions sent if account exists')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleCompleteReset = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const { data } = await api.post(ENDPOINTS.AUTH.RESET_PASSWORD, { token, password })
      toast.success(data.message || 'Password updated')
      navigate('/login')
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
            <span className="cw-brand-sub" style={{ color: '#98A2B3' }}>Account Recovery</span>
          </div>
        </Link>
        <div style={{ maxWidth: 400 }}>
          <div className="cw-kpi-icon cw-kpi-icon-blue" style={{ marginBottom: 18 }}>
            <KeyRound size={18} />
          </div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700, lineHeight: 1.2 }}>
            Time-limited encrypted password recovery.
          </h2>
          <p style={{ marginTop: 12, color: '#CBD5E1', fontSize: '0.92rem', lineHeight: 1.6 }}>
            Reset tokens are cryptographically hashed and expire automatically after 15 minutes to keep your financial profile protected.
          </p>
        </div>
        <span style={{ fontSize: '0.8rem', color: '#98A2B3' }}>Customer Portal Security</span>
      </aside>

      <main className="cw-auth-main">
        <div className="cw-auth-card">
          <h1 className="cw-page-title" style={{ fontSize: '1.375rem' }}>
            {mode === 'request' ? 'Reset your password' : 'Set a new password'}
          </h1>
          <p className="cw-page-sub">
            {mode === 'request'
              ? 'Enter your email address to receive password reset instructions.'
              : 'Provide your reset token and choose a new password.'}
          </p>

          {error && <div className="cw-alert cw-alert-danger" role="alert" style={{ marginTop: 16 }}>{error}</div>}
          {statusMessage && <div className="cw-alert cw-alert-success" role="status" style={{ marginTop: 16 }}>{statusMessage}</div>}

          {mode === 'request' ? (
            <form onSubmit={handleRequestReset} style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="cw-field">
                <label htmlFor="fp-email" className="cw-label">Email address</label>
                <input id="fp-email" type="email" className="cw-input" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <button type="submit" className="cw-btn cw-btn-primary cw-btn-block" disabled={submitting}>
                {submitting ? 'Sending...' : 'Send Reset Instructions'}
              </button>
              <button type="button" className="cw-btn cw-btn-secondary cw-btn-sm cw-btn-block" onClick={() => setMode('reset')}>
                I already have a reset token
              </button>
            </form>
          ) : (
            <form onSubmit={handleCompleteReset} style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="cw-field">
                <label htmlFor="fp-token" className="cw-label">Reset Token</label>
                <input id="fp-token" type="text" className="cw-input cw-mono" placeholder="Paste recovery token" value={token} onChange={(e) => setToken(e.target.value)} required />
              </div>
              <div className="cw-field">
                <label htmlFor="fp-password" className="cw-label">New Password</label>
                <div className="cw-input-wrap">
                  <input
                    id="fp-password"
                    type={showPassword ? 'text' : 'password'}
                    className="cw-input cw-input-with-suffix"
                    placeholder="Minimum 6 characters"
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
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
              <button type="submit" className="cw-btn cw-btn-primary cw-btn-block" disabled={submitting}>
                {submitting ? 'Updating...' : 'Reset Password'}
              </button>
            </form>
          )}

          <p className="cw-page-sub" style={{ marginTop: 22, textAlign: 'center' }}>
            <Link to="/login" style={{ color: 'var(--cw-primary)', fontWeight: 600 }}>&larr; Back to Sign In</Link>
          </p>
        </div>
      </main>
    </div>
  )
}
