import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Eye, EyeOff, Lock, CheckCircle2, Mail } from 'lucide-react'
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
        <Logo subtitle="Enterprise Underwriting Suite" dark />

        <div style={{ maxWidth: 430 }}>
          <span className="cw-badge cw-badge-info" style={{ marginBottom: 18 }}>Restricted Access</span>
          <h2 style={{ fontSize: '1.95rem', fontWeight: 700, lineHeight: 1.2, letterSpacing: '-0.02em' }}>
            Banking underwriting, audit governance, and risk analytics.
          </h2>
          <p style={{ marginTop: 14, color: '#CBD5E1', fontSize: '0.94rem', lineHeight: 1.65 }}>
            Isolated operations environment with server-enforced administrator RBAC, immutable decision ledgers, and calibrated ML decision support.
          </p>

          <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 13 }}>
            {[
              'Automatic JWT expiration & dedicated cw_admin_token isolation',
              'Mandatory written rationale required on every lending decision',
              'Append-only AdminLog audit trail enforced at database layer',
            ].map((item) => (
              <div key={item} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: '0.86rem', color: '#E4E7EC' }}>
                <CheckCircle2 size={16} style={{ color: '#12B76A', flexShrink: 0 }} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', color: '#98A2B3' }}>
          <Lock size={14} /> Customer accounts are automatically blocked from admin endpoints
        </div>
      </aside>

      <main className="cw-auth-main">
        <div className="cw-auth-card">
          <div style={{ marginBottom: 20 }}>
            <Logo subtitle="Restricted Underwriting Portal" markColor="navy" />
          </div>

          <h1 className="cw-page-title" style={{ fontSize: '1.4rem' }}>Administrator Sign In</h1>
          <p className="cw-page-sub">Authorized staff only. Sessions expire automatically on JWT timeout.</p>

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
