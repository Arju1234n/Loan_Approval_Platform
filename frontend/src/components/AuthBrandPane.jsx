import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, FileCheck2, Lock, ShieldCheck } from 'lucide-react'
import Logo from './Logo'

function BrandCapabilityCard() {
  return (
    <div
      className="cw-login-visual"
      aria-hidden="true"
      style={{
        padding: 20,
        background: 'linear-gradient(155deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)',
        border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: 16,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#93C5FD' }}>
          Borrower Workspace
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.72rem', fontWeight: 600, color: '#6EE7B7' }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10B981' }} />
          Role-Isolated JWT
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {[
          { icon: CheckCircle2, title: '4-Step Guided Origination', meta: 'Real-time EMI & DTI checks' },
          { icon: FileCheck2, title: 'Encrypted Document Vault', meta: 'PDF, PNG & JPG verification proofs' },
          { icon: ShieldCheck, title: 'Human Specialist Sign-Off', meta: 'Written decision rationale & notes' },
        ].map(({ icon: Icon, title, meta }) => (
          <div
            key={title}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 12px',
              borderRadius: 10,
              background: 'rgba(11, 18, 32, 0.55)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <span
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                background: 'rgba(37, 99, 235, 0.2)',
                color: '#93C5FD',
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
  )
}

export default function AuthBrandPane({
  headline = 'Your Financial Journey Starts Here.',
  description = 'A simpler way to apply for loans and manage your financial applications.',
}) {
  return (
    <aside className="cw-login-brand-pane" aria-label="CreditWise overview">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <Link to="/" aria-label="CreditWise Home" style={{ display: 'inline-block' }}>
          <Logo subtitle="Digital Lending Platform" dark markColor="blue" />
        </Link>
        <Link
          to="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.78rem',
            fontWeight: 600,
            color: '#CBD5E1',
            padding: '6px 11px',
            borderRadius: 999,
            border: '1px solid rgba(255,255,255,0.14)',
            background: 'rgba(255,255,255,0.04)',
          }}
        >
          <ArrowLeft size={13} /> Home
        </Link>
      </div>

      <div className="cw-login-brand-content">
        <div>
          <h2 className="cw-login-brand-title" style={{ fontFamily: 'var(--cw-font-display)' }}>{headline}</h2>
          <p className="cw-login-brand-sub">{description}</p>
        </div>

        <BrandCapabilityCard />
      </div>

      <p style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: '#94A3B8' }}>
        <Lock size={13} /> CreditWise Customer Portal &middot; Protected Role-Scoped Access
      </p>
    </aside>
  )
}
