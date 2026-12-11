import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Lock, Mail, ArrowRight } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import Button from './Button'
import { FormField, Input } from './FormField'

const REMEMBERED_EMAIL_KEY = 'cw_remembered_email'

export default function CustomerLoginForm({ showHeading = true }) {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState(() => (
    typeof localStorage !== 'undefined' ? (localStorage.getItem(REMEMBERED_EMAIL_KEY) || '') : ''
  ))
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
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
      if (typeof localStorage !== 'undefined') {
        if (rememberMe) {
          localStorage.setItem(REMEMBERED_EMAIL_KEY, trimmedEmail)
        } else {
          localStorage.removeItem(REMEMBERED_EMAIL_KEY)
        }
      }
      if (rememberMe) {
        await login(trimmedEmail, password)
      } else {
        await login(trimmedEmail, password, { remember: false })
      }
      toast.success('Signed in to CreditWise')
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="cw-login-card-surface">
      {showHeading && (
        <>
          <h1 className="cw-login-heading">Welcome Back</h1>
          <p className="cw-login-desc">Sign in to continue your financial journey.</p>
        </>
      )}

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
            <Link to="/forgot-password" style={{ fontSize: '0.8125rem', color: 'var(--cw-primary)', fontWeight: 600 }}>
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

        <label className="cw-checkbox-row">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
          />
          <span>Remember me on this device</span>
        </label>

        <Button id="login-submit" type="submit" block loading={submitting} className="cw-login-submit">
          {submitting ? 'Signing In...' : 'Sign In'}
        </Button>
      </form>

      <div className="cw-login-divider">
        <span>New to CreditWise?</span>
      </div>

      <Link to="/register" className="cw-login-register-link">
        <span>Create Account</span>
        <ArrowRight size={15} style={{ marginLeft: 6 }} aria-hidden="true" />
      </Link>
    </div>
  )
}
