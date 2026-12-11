import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, CheckCircle2, ShieldCheck, User, Mail, Lock } from 'lucide-react'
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
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (name.trim().length < 2) {
      setError('Full name must be at least 2 characters.')
      return
    }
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
        <Link to="/">
          <Logo subtitle="Customer Onboarding" dark markColor="blue" />
        </Link>

        <div style={{ maxWidth: 430 }}>
          <span className="cw-badge cw-badge-success" style={{ marginBottom: 18 }}>Customer Account</span>
          <h2 style={{ fontSize: '1.95rem', fontWeight: 700, lineHeight: 1.2, letterSpacing: '-0.02em' }}>
            Transparent terms, from application to final decision.
          </h2>
          <p style={{ marginTop: 14, color: '#CBD5E1', fontSize: '0.95rem', lineHeight: 1.65 }}>
            Create your borrower profile in seconds to estimate EMI, upload supporting documents and follow every review step.
          </p>

          <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 13 }}>
            {[
              'Step-by-step loan application with clear pre-submit review',
              'Real-time EMI and Debt-to-Income affordability preview',
              'Direct notifications whenever your file moves forward',
            ].map((item) => (
              <div key={item} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: '0.88rem', color: '#E4E7EC' }}>
                <CheckCircle2 size={16} style={{ color: '#059669', flexShrink: 0 }} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p style={{ fontSize: '0.8rem', color: '#98A2B3' }}>Your account is protected with role-isolated JWT security.</p>
      </aside>

      <main className="cw-auth-main">
        <div className="cw-auth-card">
          <div className="cw-row-between" style={{ marginBottom: 20 }}>
            <Link to="/">
              <Logo subtitle="Lending Portal" />
            </Link>
            <ShieldCheck size={20} style={{ color: 'var(--cw-primary)' }} aria-hidden="true" />
          </div>

          <h1 className="cw-page-title" style={{ fontSize: '1.4rem' }}>Start Your Loan Journey</h1>
          <p className="cw-page-sub">Create your CreditWise account to apply for a loan and track underwriting updates.</p>

          {error && (
            <div className="cw-alert cw-alert-danger" role="alert" style={{ marginTop: 16 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <FormField id="reg-name" label="Full Name">
              <Input
                id="reg-name"
                type="text"
                prefix={<User size={15} />}
                placeholder="Asha Mehta"
                value={name}
                onChange={(e) => setName(e.target.value)}
                minLength={2}
                required
                autoComplete="name"
              />
            </FormField>

            <FormField id="reg-email" label="Email address">
              <Input
                id="reg-email"
                type="email"
                prefix={<Mail size={15} />}
                placeholder="asha@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </FormField>

            <FormField
              id="reg-password"
              label="Password"
              hint={
                password.length === 0
                  ? 'Use at least 6 characters (10+ with mixed characters recommended).'
                  : password.length < 6
                    ? 'Needs at least 6 characters.'
                    : password.length >= 10 && /[0-9]/.test(password)
                      ? 'Strong password strength.'
                      : 'Meets minimum 6-character requirement.'
              }
            >
              <Input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                prefix={<Lock size={15} />}
                placeholder="Create a strong password"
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
              {password.length > 0 && (
                <div className="cw-meter-track" style={{ marginTop: 6, height: 5 }} aria-hidden="true">
                  <div
                    style={{
                      width: password.length < 6 ? '32%' : (password.length >= 10 && /[0-9]/.test(password) ? '100%' : '68%'),
                      height: '100%',
                      background: password.length < 6 ? 'var(--cw-danger-solid)' : (password.length >= 10 && /[0-9]/.test(password) ? 'var(--cw-success-solid)' : 'var(--cw-primary)'),
                      transition: 'width 0.2s ease, background-color 0.2s ease',
                    }}
                  />
                </div>
              )}
            </FormField>

            <Button id="register-submit" type="submit" block loading={submitting}>
              {submitting ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>

          <p className="cw-page-sub" style={{ textAlign: 'center', marginTop: 20 }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--cw-primary)', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </main>
    </div>
  )
}
