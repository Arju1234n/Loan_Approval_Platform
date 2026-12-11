import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, CheckCircle2, Circle, User, Mail, Phone, Lock } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import Logo from '../components/Logo'
import AuthBrandPane from '../components/AuthBrandPane'
import Button from '../components/Button'
import { FormField, Input } from '../components/FormField'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const hasMinLen = password.length >= 6
  const hasMixedChar = /[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)
  const normalizedDigits = phone.replace(/\D/g, '')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (name.trim().length < 2) {
      setError('Full name must be at least 2 characters.')
      return
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }
    if (phone.trim() && (normalizedDigits.length < 10 || normalizedDigits.length > 15)) {
      setError('Please enter a valid phone number (10 to 15 digits).')
      return
    }
    if (!hasMinLen) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please verify your confirmation password.')
      return
    }

    setSubmitting(true)
    try {
      await register(name.trim(), email.trim(), password, phone.trim())
      toast.success('Account created successfully')
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="cw-login-shell">
      <AuthBrandPane
        headline="Your Financial Journey Starts Here."
        description="A simpler way to apply for loans and manage your financial applications."
      />

      <main className="cw-login-form-pane">
        <div className="cw-login-panel">
          <div className="cw-login-mobile-brand">
            <Link to="/" aria-label="CreditWise Home" style={{ display: 'inline-block' }}>
              <Logo subtitle="Digital Lending Platform" />
            </Link>
          </div>

          <h1 className="cw-login-heading">Create Your Account</h1>
          <p className="cw-login-desc">Start your financial journey with CreditWise.</p>

          {error && (
            <div className="cw-alert cw-alert-danger" role="alert" style={{ marginTop: 16 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="cw-login-form" style={{ marginTop: 22, gap: 15 }}>
            <FormField id="reg-name" label="Full Name">
              <Input
                id="reg-name"
                type="text"
                className="cw-login-input"
                prefix={<User size={15} />}
                placeholder="Asha Mehta"
                value={name}
                onChange={(e) => setName(e.target.value)}
                minLength={2}
                required
                autoComplete="name"
              />
            </FormField>

            <FormField id="reg-email" label="Email Address">
              <Input
                id="reg-email"
                type="email"
                className="cw-login-input"
                prefix={<Mail size={15} />}
                placeholder="asha@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </FormField>

            <FormField id="reg-phone" label="Phone Number">
              <Input
                id="reg-phone"
                type="tel"
                className="cw-login-input"
                prefix={<Phone size={15} />}
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
              />
            </FormField>

            <FormField id="reg-password" label="Password">
              <Input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                className="cw-login-input"
                prefix={<Lock size={15} />}
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
                autoComplete="new-password"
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
              <ul style={{ listStyle: 'none', marginTop: 6, display: 'flex', flexDirection: 'column', gap: 3, fontSize: '0.75rem', color: 'var(--cw-text-muted)' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: 6, color: hasMinLen ? 'var(--cw-success)' : 'var(--cw-text-muted)' }}>
                  {hasMinLen ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                  <span>Minimum 6 characters (required)</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: 6, color: hasMixedChar ? 'var(--cw-success)' : 'var(--cw-text-muted)' }}>
                  {hasMixedChar ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                  <span>Number or symbol recommended</span>
                </li>
              </ul>
            </FormField>

            <FormField id="reg-confirm-password" label="Confirm Password">
              <Input
                id="reg-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                className="cw-login-input"
                prefix={<Lock size={15} />}
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={6}
                required
                autoComplete="new-password"
                suffix={(
                  <button
                    type="button"
                    className="cw-input-suffix-btn"
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    onClick={() => setShowConfirmPassword((v) => !v)}
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                )}
              />
            </FormField>

            <Button id="register-submit" type="submit" block loading={submitting} className="cw-login-submit">
              {submitting ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>

          <p style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--cw-border-subtle)', textAlign: 'center', fontSize: '0.86rem', color: 'var(--cw-text-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--cw-primary)', fontWeight: 600 }}>
              Sign In
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}
