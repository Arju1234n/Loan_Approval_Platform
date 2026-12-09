import { useState } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, KeyRound, Mail, Lock, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'
import { ENDPOINTS } from '../shared/contracts'
import api from '../services/api'
import Logo from '../components/Logo'
import Button from '../components/Button'
import { FormField, Input } from '../components/FormField'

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
        <Link to="/">
          <Logo subtitle="Account Recovery" dark markColor="blue" />
        </Link>
        <div style={{ maxWidth: 420 }}>
          <div className="cw-kpi-icon cw-kpi-icon-blue" style={{ marginBottom: 18 }}>
            <KeyRound size={18} />
          </div>
          <h2 style={{ fontSize: '1.85rem', fontWeight: 700, lineHeight: 1.2 }}>
            Time-limited encrypted password recovery.
          </h2>
          <p style={{ marginTop: 12, color: '#CBD5E1', fontSize: '0.94rem', lineHeight: 1.65 }}>
            Reset tokens are cryptographically hashed and expire automatically after 15 minutes to keep your financial profile protected.
          </p>
        </div>
        <span style={{ fontSize: '0.8rem', color: '#98A2B3' }}>Customer Portal Security</span>
      </aside>

      <main className="cw-auth-main">
        <div className="cw-auth-card">
          <div style={{ marginBottom: 18 }}>
            <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', fontWeight: 600, color: 'var(--cw-primary)' }}>
              <ArrowLeft size={14} /> Back to Sign In
            </Link>
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <span className={`cw-badge ${mode === 'request' ? 'cw-badge-info' : 'cw-badge-success'}`}>
              1. Request Reset
            </span>
            <span className={`cw-badge ${mode === 'reset' ? 'cw-badge-info' : 'cw-badge-neutral'}`}>
              2. New Password
            </span>
          </div>

          <h1 className="cw-page-title" style={{ fontSize: '1.4rem' }}>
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
            <form onSubmit={handleRequestReset} style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <FormField id="fp-email" label="Email address">
                <Input
                  id="fp-email"
                  type="email"
                  prefix={<Mail size={15} />}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </FormField>
              <Button type="submit" block loading={submitting}>
                {submitting ? 'Sending...' : 'Send Reset Instructions'}
              </Button>
              <Button type="button" variant="secondary" size="sm" block onClick={() => setMode('reset')}>
                I already have a reset token
              </Button>
            </form>
          ) : (
            <form onSubmit={handleCompleteReset} style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <FormField id="fp-token" label="Reset Token">
                <Input
                  id="fp-token"
                  type="text"
                  className="cw-mono"
                  prefix={<KeyRound size={15} />}
                  placeholder="Paste recovery token"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  required
                />
              </FormField>
              <FormField id="fp-password" label="New Password" hint="Minimum 6 characters required.">
                <Input
                  id="fp-password"
                  type={showPassword ? 'text' : 'password'}
                  prefix={<Lock size={15} />}
                  placeholder="Minimum 6 characters"
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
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
              <Button type="submit" block loading={submitting}>
                {submitting ? 'Updating Password...' : 'Update Password'}
              </Button>
              <Button type="button" variant="ghost" size="sm" block onClick={() => setMode('request')}>
                Request another reset token
              </Button>
            </form>
          )}
        </div>
      </main>
    </div>
  )
}
