import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, CheckCircle2, Circle, ShieldCheck, User, Mail, Lock } from 'lucide-react'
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

  const hasMinLen = password.length >= 6
  const hasMixedChar = /[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)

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
    if (!hasMinLen) {
      setError('Password must be at least 6 characters.')
      return
    }
    setSubmitting(true)
    try {
      await register(name.trim(), email.trim(), password)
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
          <Logo subtitle="Digital Lending" dark markColor="blue" />
        </Link>

        <div style={{ maxWidth: 430 }}>
          <h2 style={{ fontSize: '1.95rem', fontWeight: 700, lineHeight: 1.2, letterSpacing: '-0.02em' }}>
            A Smarter Way to Move Forward.
          </h2>
          <p style={{ marginTop: 14, color: '#CBD5E1', fontSize: '0.95rem', lineHeight: 1.65 }}>
            Create your borrower profile in under a minute to estimate payments, apply online and manage your loan documents securely.
          </p>

          <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 13 }}>
            {[
              'Simple loan application.',
              'Transparent application tracking.',
              'Secure document management.',
            ].map((item) => (
              <div key={item} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: '0.88rem', color: '#E4E7EC' }}>
                <CheckCircle2 size={16} style={{ color: '#059669', flexShrink: 0 }} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p style={{ fontSize: '0.8rem', color: '#98A2B3' }}>Customer accounts are strictly separated from underwriting operations.</p>
      </aside>

      <main className="cw-auth-main">
        <div className="cw-auth-card">
          <div className="cw-row-between" style={{ marginBottom: 18 }}>
            <Link to="/">
              <Logo subtitle="Digital Lending" />
            </Link>
            <ShieldCheck size={20} style={{ color: 'var(--cw-primary)' }} aria-hidden="true" />
          </div>

          <h1 className="cw-page-title" style={{ fontSize: '1.4rem' }}>Create an Account</h1>
          <p className="cw-page-sub">Set up your CreditWise account to start your loan application.</p>

          {error && (
            <div className="cw-alert cw-alert-danger" role="alert" style={{ marginTop: 16 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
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

            <FormField id="reg-email" label="Email Address">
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

            <FormField id="reg-password" label="Password">
              <Input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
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
              <ul style={{ listStyle: 'none', marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.76rem', color: 'var(--cw-text-muted)' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: 6, color: hasMinLen ? 'var(--cw-success)' : 'var(--cw-text-muted)' }}>
                  {hasMinLen ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                  <span>Minimum 6 characters (required)</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: 6, color: hasMixedChar ? 'var(--cw-success)' : 'var(--cw-text-muted)' }}>
                  {hasMixedChar ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                  <span>Include at least one number or symbol (recommended)</span>
                </li>
              </ul>
            </FormField>

            <Button id="register-submit" type="submit" block loading={submitting}>
              {submitting ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>

          <p className="cw-page-sub" style={{ textAlign: 'center', marginTop: 20 }}>
            Already have a CreditWise account?{' '}
            <Link to="/login" style={{ color: 'var(--cw-primary)', fontWeight: 600 }}>Sign In</Link>
          </p>
        </div>
      </main>
    </div>
  )
}
