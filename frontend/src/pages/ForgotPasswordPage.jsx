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
    <div className="cw-auth-page-wrap">
      <header className="cw-auth-topbar">
        <div className="cw-auth-topbar-inner">
          <Link to="/" aria-label="CreditWise Home">
            <Logo markColor="blue" />
          </Link>
          <Link to="/login" className="cw-btn cw-btn-secondary cw-btn-sm">
            Login
          </Link>
        </div>
      </header>

      <main className="cw-auth-center">
        <div className="cw-auth-form-card">
          <div style={{ marginBottom: 18 }}>
            <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', fontWeight: 600, color: 'var(--cw-primary)' }}>
              <ArrowLeft size={14} /> Back to Login
            </Link>
          </div>

          <h1 className="cw-auth-heading" style={{ fontSize: '1.45rem' }}>
            {mode === 'request' ? 'Reset your password' : 'Set a new password'}
          </h1>
          <p className="cw-auth-desc">
            {mode === 'request'
              ? 'Enter your email address to receive password reset instructions.'
              : 'Enter your reset token and choose a new password.'}
          </p>

          {error && <div className="cw-alert cw-alert-danger" role="alert" style={{ marginTop: 16 }}>{error}</div>}
          {statusMessage && <div className="cw-alert cw-alert-success" role="status" style={{ marginTop: 16 }}>{statusMessage}</div>}

          {mode === 'request' ? (
            <form onSubmit={handleRequestReset} className="cw-auth-form" style={{ marginTop: 22 }}>
              <FormField id="fp-email" label="Email">
                <Input
                  id="fp-email"
                  type="email"
                  className="cw-auth-input"
                  prefix={<Mail size={15} />}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </FormField>
              <Button type="submit" block loading={submitting} className="cw-auth-submit">
                {submitting ? 'Sending...' : 'Send Reset Instructions'}
              </Button>
              <Button type="button" variant="secondary" size="sm" block onClick={() => setMode('reset')}>
                I already have a reset token
              </Button>
            </form>
          ) : (
            <form onSubmit={handleCompleteReset} className="cw-auth-form" style={{ marginTop: 22 }}>
              <FormField id="fp-token" label="Reset Token">
                <Input
                  id="fp-token"
                  type="text"
                  className="cw-mono cw-auth-input"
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
                  className="cw-auth-input"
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
              <Button type="submit" block loading={submitting} className="cw-auth-submit">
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
