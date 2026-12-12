import { Link } from 'react-router-dom'
import Logo from '../components/Logo'
import CustomerLoginForm from '../components/CustomerLoginForm'

export default function LoginPage() {
  return (
    <div className="cw-auth-page-wrap">
      <header className="cw-auth-topbar">
        <div className="cw-auth-topbar-inner">
          <Link to="/" aria-label="CreditWise Home">
            <Logo markColor="blue" />
          </Link>
          <Link to="/register" className="cw-btn cw-btn-secondary cw-btn-sm">
            Get Started
          </Link>
        </div>
      </header>

      <main className="cw-auth-center">
        <div className="cw-auth-form-card">
          <CustomerLoginForm />
        </div>
      </main>
    </div>
  )
}
