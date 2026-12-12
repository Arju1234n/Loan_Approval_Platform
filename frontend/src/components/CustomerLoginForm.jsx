import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import Button from './Button'
import { FormField, Input } from './FormField'

const REMEMBERED_EMAIL_KEY = 'cw_remembered_email'

export default function CustomerLoginForm() {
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
    <div>
      <h1 className="cw-auth-heading">Welcome back</h1>
      <p className="cw-auth-desc">Sign in to manage your loan applications.</p>

      {error && (
        <div className="cw-alert cw-alert-danger" role="alert" style={{ marginTop: 18 }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="cw-auth-form" noValidate>
        <FormField id="login-email" label="Email">
          <Input
            id="login-email"
            type="email"
            className="cw-auth-input"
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
            className="cw-auth-input"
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
          <span>Remember me</span>
        </label>

        <Button id="login-submit" type="submit" block loading={submitting} className="cw-auth-submit">
          {submitting ? 'Logging in...' : 'Login'}
        </Button>
      </form>

      <p style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--cw-border-subtle)', textAlign: 'center', fontSize: '0.875rem', color: 'var(--cw-text-muted)' }}>
        Don&apos;t have an account?{' '}
        <Link to="/register" style={{ color: 'var(--cw-primary)', fontWeight: 600 }}>
          Create account
        </Link>
      </p>
    </div>
  )
}
