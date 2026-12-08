import { Link } from 'react-router-dom'
import {
  ShieldCheck, FileCheck2, Clock, CheckCircle2, ArrowRight,
  Lock, Scale, Layers, Calculator, FileText, ChevronRight,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import Logo from '../components/Logo'

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Personal & Income Profile',
    desc: 'Share household earnings, employment category, and residence context cleanly in under three minutes.',
  },
  {
    step: '02',
    title: 'Affordability & Debt Check',
    desc: 'Preview Debt-to-Income ratios and estimated monthly EMI at every step before formal submission.',
  },
  {
    step: '03',
    title: 'Protected Document Vault',
    desc: 'Upload verified PDF, PNG, or JPG income and collateral documents scoped exclusively to your account.',
  },
  {
    step: '04',
    title: 'Human Underwriter Decision',
    desc: 'Licensed specialists examine calibrated risk signals and issue transparent written decisions.',
  },
]

const ELIGIBILITY_ITEMS = [
  { label: 'Borrower Age Range', value: '19 – 99 years' },
  { label: 'Credit Score Supported', value: '300 – 900 scale' },
  { label: 'Target DTI Benchmark', value: '≤ 35.0% recommended' },
  { label: 'Loan Terms Supported', value: '1 – 360 months' },
  { label: 'Verification Formats', value: 'PDF, PNG, JPG (max 5 MB)' },
]

export default function LandingPage() {
  const { user } = useAuth()

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cw-surface)', display: 'flex', flexDirection: 'column' }}>
      <header className="cw-landing-header">
        <div className="cw-container" style={{ height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <Link to="/" aria-label="CreditWise Home">
            <Logo subtitle="Digital Lending Platform" />
          </Link>

          <nav
            aria-label="Landing navigation"
            className="cw-landing-nav-links"
            style={{ display: 'flex', alignItems: 'center', gap: 26, fontSize: '0.875rem', fontWeight: 500, color: 'var(--cw-secondary)' }}
          >
            <a href="#benefits">Benefits</a>
            <a href="#process">How It Works</a>
            <a href="#eligibility">Eligibility</a>
            <a href="#transparency">Trust &amp; Security</a>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {user ? (
              <Link to="/dashboard" className="cw-btn cw-btn-primary">
                Open Dashboard <ArrowRight size={15} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="cw-btn cw-btn-ghost">Sign In</Link>
                <Link to="/register" className="cw-btn cw-btn-primary">Apply for Loan</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main style={{ flex: 1 }}>
        {/* Hero Section */}
        <section className="cw-landing-hero">
          <div className="cw-container cw-hero-grid">
            <div>
              <span className="cw-badge cw-badge-info" style={{ marginBottom: 18 }}>
                <span className="cw-badge-dot" aria-hidden="true" /> Responsible Digital Underwriting
              </span>
              <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.85rem)', fontWeight: 800, color: 'var(--cw-heading)', lineHeight: 1.1, letterSpacing: '-0.03em' }}>
                Clear, transparent loan applications built around real affordability.
              </h1>
              <p style={{ marginTop: 18, fontSize: 'var(--cw-text-lg)', color: 'var(--cw-slate)', lineHeight: 1.65, maxWidth: 560 }}>
                Complete guided multi-step loan applications with server-verified Debt-to-Income checks, protected document submission, and real-time underwriting status tracking.
              </p>

              <div style={{ marginTop: 28, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link to={user ? '/apply' : '/register'} className="cw-btn cw-btn-primary cw-btn-lg">
                  Apply for Loan <ArrowRight size={16} />
                </Link>
                <Link to="/login" className="cw-btn cw-btn-secondary cw-btn-lg">
                  Sign In to Track Application
                </Link>
              </div>

              <div style={{ marginTop: 28, display: 'flex', gap: 22, flexWrap: 'wrap', fontSize: '0.82rem', color: 'var(--cw-text-muted)', fontWeight: 500 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle2 size={15} style={{ color: 'var(--cw-success-solid)' }} /> No automated denials
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Lock size={15} style={{ color: 'var(--cw-primary)' }} /> Encrypted document vault
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={15} style={{ color: 'var(--cw-warn-solid)' }} /> 1–3 business day SLA
                </span>
              </div>
            </div>

            {/* Enterprise Workflow Preview Card */}
            <div className="cw-card cw-card-lg" style={{ padding: 26, boxShadow: 'var(--cw-shadow-lg)' }}>
              <div className="cw-card-header" style={{ marginBottom: 18 }}>
                <div>
                  <p style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--cw-primary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Illustrative Workflow Preview
                  </p>
                  <p style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--cw-heading)', marginTop: 2 }}>
                    Affordability &amp; Decision Checkpoints
                  </p>
                </div>
                <span className="cw-badge cw-badge-success">
                  <span className="cw-badge-dot" aria-hidden="true" /> Human Verified
                </span>
              </div>

              <div className="cw-grid-2">
                <div className="cw-card-muted">
                  <span className="cw-field-hint" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Calculator size={13} /> Authoritative DTI Target
                  </span>
                  <p className="cw-tabular" style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--cw-heading)', marginTop: 4 }}>
                    &le; 35.0%
                  </p>
                  <div className="cw-meter-track" style={{ marginTop: 10 }}>
                    <div style={{ width: '35%', height: '100%', background: 'var(--cw-success-solid)' }} />
                  </div>
                </div>
                <div className="cw-card-muted">
                  <span className="cw-field-hint" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <FileText size={13} /> Verified Vault Formats
                  </span>
                  <p style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--cw-heading)', marginTop: 4 }}>
                    PDF / PNG / JPG
                  </p>
                  <p className="cw-field-hint" style={{ marginTop: 8 }}>Max 5 MB &middot; Owner-scoped</p>
                </div>
              </div>

              <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 11 }}>
                {[
                  'Server-computed Debt-to-Income & EMI verification',
                  'Protected demographic fields excluded from ML scoring',
                  'Mandatory written rationale logged on every decision',
                ].map((line) => (
                  <div key={line} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.85rem', color: 'var(--cw-text)' }}>
                    <CheckCircle2 size={16} style={{ color: 'var(--cw-success-solid)', flexShrink: 0 }} />
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section id="benefits" className="cw-landing-section">
          <div className="cw-container">
            <div style={{ maxWidth: 600, marginBottom: 32 }}>
              <p className="cw-page-eyebrow">Why CreditWise</p>
              <h2 className="cw-page-title">Built like modern banking infrastructure</h2>
              <p className="cw-page-sub">Engineered for borrower clarity, auditability, and fair human-led underwriting.</p>
            </div>

            <div className="cw-grid-3">
              <div className="cw-card cw-card-interactive">
                <div className="cw-kpi-icon cw-kpi-icon-blue" style={{ marginBottom: 14 }}>
                  <ShieldCheck size={18} />
                </div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Human Underwriting Finality</h3>
                <p className="cw-page-sub" style={{ marginTop: 8 }}>
                  Calibrated risk scoring strictly supports licensed human underwriters and never automatically approves or rejects your application.
                </p>
              </div>
              <div className="cw-card cw-card-interactive">
                <div className="cw-kpi-icon cw-kpi-icon-success" style={{ marginBottom: 14 }}>
                  <FileCheck2 size={18} />
                </div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Protected Document Vault</h3>
                <p className="cw-page-sub" style={{ marginTop: 8 }}>
                  Submit income proofs, bank statements, and collateral files through signature-checked endpoints scoped solely to your account.
                </p>
              </div>
              <div className="cw-card cw-card-interactive">
                <div className="cw-kpi-icon cw-kpi-icon-warn" style={{ marginBottom: 14 }}>
                  <Scale size={18} />
                </div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Fairness-Audited Modeling</h3>
                <p className="cw-page-sub" style={{ marginTop: 8 }}>
                  Protected demographic attributes are excluded from model inference features and continuously monitored for parity.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Application Process Section */}
        <section id="process" className="cw-landing-section" style={{ background: 'var(--cw-bg)' }}>
          <div className="cw-container">
            <div style={{ maxWidth: 620, marginBottom: 32 }}>
              <p className="cw-page-eyebrow">Application Process</p>
              <h2 className="cw-page-title">Four clear steps from inquiry to decision</h2>
              <p className="cw-page-sub">Every milestone updates in real time inside your Customer Portal.</p>
            </div>

            <div className="cw-grid-4">
              {PROCESS_STEPS.map((item) => (
                <div key={item.step} className="cw-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="cw-row-between">
                    <span className="cw-mono cw-badge cw-badge-info">STEP {item.step}</span>
                    <ChevronRight size={15} style={{ color: 'var(--cw-text-muted)' }} aria-hidden="true" />
                  </div>
                  <h3 style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--cw-heading)', marginTop: 4 }}>{item.title}</h3>
                  <p className="cw-page-sub" style={{ marginTop: 0 }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Eligibility & Transparency */}
        <section id="eligibility" className="cw-landing-section">
          <div className="cw-container">
            <div className="cw-grid-2" style={{ alignItems: 'stretch' }}>
              <div className="cw-card">
                <p className="cw-page-eyebrow">Eligibility Criteria</p>
                <h2 className="cw-card-title" style={{ fontSize: '1.2rem' }}>What you need to apply</h2>
                <p className="cw-page-sub" style={{ marginBottom: 18 }}>
                  Clear borrower standards verified transparently during your multi-step application.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {ELIGIBILITY_ITEMS.map((item) => (
                    <div key={item.label} className="cw-card-muted cw-row-between" style={{ padding: '11px 14px' }}>
                      <span style={{ fontSize: '0.86rem', color: 'var(--cw-secondary)', fontWeight: 500 }}>{item.label}</span>
                      <strong className="cw-tabular" style={{ fontSize: '0.86rem', color: 'var(--cw-heading)' }}>{item.value}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div
                id="transparency"
                className="cw-card cw-card-lg"
                style={{
                  background: 'var(--cw-navy)',
                  color: '#F8FAFC',
                  borderColor: 'var(--cw-navy-800)',
                  padding: '32px 34px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 24,
                }}
              >
                <div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#93C5FD', marginBottom: 10 }}>
                    <Layers size={15} /> Security &amp; Transparency Guarantee
                  </div>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.25 }}>
                    End-to-end role isolation and immutable decision trails.
                  </h2>
                  <p style={{ marginTop: 12, color: '#CBD5E1', fontSize: '0.92rem', lineHeight: 1.65 }}>
                    Customer sessions are strictly separated from internal operations, every uploaded document is signature-validated, and every underwriting review carries an accountable written rationale.
                  </p>
                </div>

                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <Link to={user ? '/apply' : '/register'} className="cw-btn cw-btn-primary cw-btn-lg">
                    Begin Application <ArrowRight size={16} />
                  </Link>
                  <Link to="/login" className="cw-btn cw-btn-secondary cw-btn-lg">
                    Borrower Sign In
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer style={{ background: 'var(--cw-bg)', padding: '40px 0', borderTop: '1px solid var(--cw-border)' }}>
        <div className="cw-container">
          <div className="cw-row-between" style={{ alignItems: 'flex-start', gap: 28 }}>
            <div style={{ maxWidth: 320 }}>
              <Logo subtitle="Digital Lending Platform" />
              <p className="cw-field-hint" style={{ marginTop: 10 }}>
                Responsible consumer lending with transparent DTI verification, document encryption, and human-led underwriting.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 36, flexWrap: 'wrap', fontSize: '0.84rem', color: 'var(--cw-secondary)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <strong style={{ color: 'var(--cw-heading)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Portal</strong>
                <Link to="/register">Apply for Loan</Link>
                <Link to="/login">Customer Sign In</Link>
                <Link to="/forgot-password">Password Recovery</Link>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <strong style={{ color: 'var(--cw-heading)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Architecture</strong>
                <a href="#benefits">Why CreditWise</a>
                <a href="#process">How It Works</a>
                <a href="#eligibility">Eligibility Rules</a>
              </div>
            </div>
          </div>
          <div style={{ marginTop: 28, paddingTop: 18, borderTop: '1px solid var(--cw-border)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, fontSize: '0.78rem', color: 'var(--cw-text-muted)' }}>
            <span>CreditWise Lending Platform &middot; Human-Reviewed Underwriting</span>
            <span>Customer Portal</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
