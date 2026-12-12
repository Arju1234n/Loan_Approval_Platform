import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, CheckCircle2, Circle, User, Mail, Phone, Lock } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import Logo from '../components/Logo'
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
        <div className="cw-auth-form-card" style={{ maxWidth: 460 }}>
          <h1 className="cw-auth-heading">Create your account</h1>
          <p className="cw-auth-desc">Apply for loans and track approval updates in one place.</p>

          {error && (
            <div className="cw-alert cw-alert-danger" role="alert" style={{ marginTop: 16 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="cw-auth-form" style={{ marginTop: 20 }}>
            <FormField id="reg-name" label="Full name">
              <Input
                id="reg-name"
                type="text"
                className="cw-auth-input"
                prefix={<User size={15} />}
                placeholder="Asha Mehta"
                value={name}
                onChange={(e) => setName(e.target.value)}
                minLength={2}
                required
                autoComplete="name"
              />
            </FormField>

            <FormField id="reg-email" label="Email">
              <Input
                id="reg-email"
                type="email"
                className="cw-auth-input"
                prefix={<Mail size={15} />}
                placeholder="asha@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </FormField>

            <FormField id="reg-phone" label="Phone number">
              <Input
                id="reg-phone"
                type="tel"
                className="cw-auth-input"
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
                className="cw-auth-input"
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
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, fontSize: '0.75rem', color: hasMinLen ? 'var(--cw-success)' : 'var(--cw-text-muted)' }}>
                {hasMinLen ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                <span>At least 6 characters</span>
              </div>
            </FormField>

            <FormField id="reg-confirm-password" label="Confirm password">
              <Input
                id="reg-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                className="cw-auth-input"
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

            <Button id="register-submit" type="submit" block loading={submitting} className="cw-auth-submit">
              {submitting ? 'Creating account...' : 'Create account'}
            </Button>
          </form>

          <p style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--cw-border-subtle)', textAlign: 'center', fontSize: '0.875rem', color: 'var(--cw-text-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--cw-primary)', fontWeight: 600 }}>
              Login
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}
