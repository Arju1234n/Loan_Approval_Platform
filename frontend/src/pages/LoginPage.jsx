import { Link } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import Logo from '../components/Logo'
import CustomerLoginForm from '../components/CustomerLoginForm'

const TRUST_HIGHLIGHTS = [
  'Simple loan application.',
  'Transparent application tracking.',
  'Secure document management.',
]

export default function LoginPage() {
  return (
    <div className="cw-login-shell">
      {/* Left Branding Pane */}
      <aside className="cw-login-brand-pane" aria-label="CreditWise overview">
        <div>
          <Link to="/" aria-label="CreditWise Home">
            <Logo dark markColor="blue" />
          </Link>
        </div>

        <div className="cw-login-brand-content">
          <div>
            <h2 className="cw-login-brand-title">
              A Smarter Way to Move Forward.
            </h2>
            <p className="cw-login-brand-sub">
              Apply for loans, track your applications and manage supporting documents through one secure platform.
            </p>
          </div>
        </div>

        <ul className="cw-login-trust-list">
          {TRUST_HIGHLIGHTS.map((item) => (
            <li key={item} className="cw-login-trust-item">
              <CheckCircle2 size={16} style={{ color: '#059669', flexShrink: 0 }} aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </aside>

      {/* Right Login Form Pane */}
      <main className="cw-login-form-pane">
        <div className="cw-login-panel">
          <div className="cw-login-mobile-brand">
            <Link to="/" aria-label="CreditWise Home">
              <Logo subtitle="Digital Lending" />
            </Link>
            <p style={{ marginTop: 10, fontSize: '0.88rem', color: 'var(--cw-slate)' }}>
              A Smarter Way to Move Forward.
            </p>
          </div>
          <CustomerLoginForm />
        </div>
      </main>
    </div>
  )
}
