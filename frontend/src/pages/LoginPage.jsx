import { Link } from 'react-router-dom'
import Logo from '../components/Logo'
import AuthBrandPane from '../components/AuthBrandPane'
import CustomerLoginForm from '../components/CustomerLoginForm'

export default function LoginPage() {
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
            <p style={{ marginTop: 10, fontSize: '0.88rem', fontWeight: 600, color: 'var(--cw-heading)' }}>
              Your Financial Journey Starts Here.
            </p>
            <p style={{ marginTop: 2, fontSize: '0.82rem', color: 'var(--cw-slate)' }}>
              A simpler way to apply for loans and manage your financial applications.
            </p>
          </div>

          <CustomerLoginForm />
        </div>
      </main>
    </div>
  )
}
