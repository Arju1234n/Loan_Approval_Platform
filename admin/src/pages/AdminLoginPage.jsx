import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Eye, EyeOff, Lock, Mail, ShieldCheck, ScrollText, Users } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import Logo from '../components/Logo'
import Button from '../components/Button'
import { FormField, Input } from '../components/FormField'

export default function AdminLoginPage() {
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
    setSubmitting(true)
    try {
      await login(email, password)
      toast.success('Authenticated to Underwriting Console')
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="cw-auth-split">
      <aside className="cw-auth-aside">
        <Logo subtitle="Operations Console" dark />

        <div style={{ maxWidth: 440 }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              padding: '5px 12px',
              borderRadius: 999,
              background: 'rgba(37, 99, 235, 0.18)',
              border: '1px solid rgba(147, 197, 253, 0.25)',
              color: '#93C5FD',
              fontSize: '0.72rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              marginBottom: 18,
            }}
          >
            Institutional Staff Access
          </span>
          <h2 style={{ fontFamily: 'var(--cw-font-display)', fontSize: '2.1rem', fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.03em' }}>
            Underwriting operations, risk review &amp; portfolio analytics.
          </h2>
          <p style={{ marginTop: 14, color: '#CBD5E1', fontSize: '0.94rem', lineHeight: 1.65 }}>
            Dedicated workspace for lending officers and risk analysts with role-based access, document inspection and decision logging.
          </p>

          <div
            style={{
              marginTop: 28,
              padding: 16,
              borderRadius: 16,
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            {[
              { icon: Users, title: 'Role-Scoped Authentication', meta: 'Strict separation from borrower accounts' },
              { icon: ShieldCheck, title: 'Mandatory Decision Rationale', meta: 'Written notes on every status change' },
              { icon: ScrollText, title: 'Immutable Audit Trail', meta: 'Full compliance visibility & CSV exports' },
            ].map(({ icon: Icon, title, meta }) => (
              <div
                key={title}
                style={{
                  display: 'flex',
                  gap: 12,
                  alignItems: 'center',
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'rgba(11, 18, 32, 0.5)',
                  border: '1px solid rgba(255, 255, 255, 0.07)',
                }}
              >
                <span
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 8,
                    background: 'rgba(16, 185, 129, 0.16)',
                    color: '#6EE7B7',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={15} />
                </span>
                <div>
                  <p style={{ fontSize: '0.84rem', fontWeight: 600, color: '#F8FAFC' }}>{title}</p>
                  <p style={{ fontSize: '0.74rem', color: '#94A3B8' }}>{meta}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', color: '#98A2B3' }}>
          <Lock size={14} /> Customer accounts cannot sign in to operations endpoints
        </div>
      </aside>

      <main className="cw-auth-main">
        <div className="cw-auth-card">
          <div style={{ marginBottom: 20 }}>
            <Logo subtitle="Operations Console" markColor="navy" />
          </div>

          <h1 className="cw-page-title" style={{ fontSize: '1.4rem' }}>Administrator Sign In</h1>
          <p className="cw-page-sub">Authorized staff only. Sign in with your operations credentials.</p>

          {error && (
            <div className="cw-alert cw-alert-danger" role="alert" style={{ marginTop: 16 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <FormField id="admin-email" label="Corporate Email">
              <Input
                id="admin-email"
                type="email"
                prefix={<Mail size={15} />}
                placeholder="admin@creditwise.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="username"
              />
            </FormField>

            <FormField id="admin-password" label="Password">
              <Input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                prefix={<Lock size={15} />}
                placeholder="Enter administrator password"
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

            {import.meta.env.DEV && !import.meta.env.VITEST && (
              <Button
                variant="secondary"
                size="sm"
                block
                onClick={() => {
                  setEmail('admin@creditwise.com')
                  setPassword('Admin@123')
                }}
              >
                Fill Seeded Dev Admin (admin@creditwise.com)
              </Button>
            )}

            <Button id="admin-login-submit" type="submit" variant="navy" block loading={submitting}>
              {submitting ? 'Verifying Credentials...' : 'Sign In to Operations'}
            </Button>
          </form>
        </div>
      </main>
    </div>
  )
}
