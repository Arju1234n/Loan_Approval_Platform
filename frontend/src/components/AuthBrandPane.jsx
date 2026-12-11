import { Link } from 'react-router-dom'
import Logo from './Logo'

function FintechCurveVisual() {
  return (
    <div className="cw-login-visual" aria-hidden="true">
      <svg viewBox="0 0 420 132" width="100%" height="auto" fill="none" role="presentation">
        <path d="M20 104H400" stroke="rgba(255,255,255,0.10)" strokeWidth="1" />
        <path d="M20 68H400" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 5" />
        <path d="M20 32H400" stroke="rgba(255,255,255,0.05)" strokeDasharray="3 5" />

        <rect x="34" y="76" width="44" height="28" rx="4" fill="rgba(255,255,255,0.06)" />
        <rect x="114" y="62" width="44" height="42" rx="4" fill="rgba(255,255,255,0.09)" />
        <rect x="194" y="48" width="44" height="56" rx="4" fill="rgba(29,78,216,0.34)" />
        <rect x="274" y="34" width="44" height="70" rx="4" fill="rgba(29,78,216,0.52)" />
        <rect x="354" y="24" width="44" height="80" rx="4" fill="rgba(5,150,105,0.42)" />

        <path
          d="M44 72C118 58 188 46 258 34C312 26 352 21 384 18"
          stroke="#60A5FA"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="56" cy="70" r="3.5" fill="#60A5FA" />
        <circle cx="216" cy="41" r="3.5" fill="#60A5FA" />
        <circle cx="376" cy="19" r="4.5" fill="#10B981" stroke="#0F172A" strokeWidth="1.5" />
      </svg>
    </div>
  )
}

export default function AuthBrandPane({
  headline = 'Your Financial Journey Starts Here.',
  description = 'A simpler way to apply for loans and manage your financial applications.',
}) {
  return (
    <aside className="cw-login-brand-pane" aria-label="CreditWise overview">
      <div>
        <Link to="/" aria-label="CreditWise Home" style={{ display: 'inline-block' }}>
          <Logo subtitle="Digital Lending Platform" dark markColor="blue" />
        </Link>
      </div>

      <div className="cw-login-brand-content">
        <div>
          <h2 className="cw-login-brand-title">{headline}</h2>
          <p className="cw-login-brand-sub">{description}</p>
        </div>

        <FintechCurveVisual />
      </div>

      <p style={{ fontSize: '0.78rem', color: '#94A3B8' }}>
        CreditWise Customer Portal &middot; Protected Role-Scoped Access
      </p>
    </aside>
  )
}
