import { Link } from 'react-router-dom'
import {
  ShieldCheck, FileCheck2, Clock, CheckCircle2, ArrowRight,
  Lock, Scale, Layers, HelpCircle,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

const PROCESS_STEPS = [
  { step: '01', title: 'Personal & Income Profile', desc: 'Share verified household earnings, employment details, and residential context in under 3 minutes.' },
  { step: '02', title: 'Affordability & Debt Check', desc: 'CreditWise calculates Debt-to-Income ratios and previews estimated monthly EMI before submission.' },
  { step: '03', title: 'Protected Document Vault', desc: 'Attach salary slips, tax returns, or collateral documents with strict encryption and validation.' },
  { step: '04', title: 'Human Underwriter Decision', desc: 'Authorized lending specialists review calibrated risk signals and issue transparent decisions.' },
]

export default function LandingPage() {
  const { user } = useAuth()

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cw-surface)', display: 'flex', flexDirection: 'column' }}>
      <header className="cw-landing-header">
        <div className="cw-container" style={{ height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <Link to="/" className="cw-brand" style={{ padding: 0 }}>
            <div className="cw-brand-mark">CW</div>
            <div>
              <span className="cw-brand-name">CreditWise</span>
              <span className="cw-brand-sub">Digital Lending Platform</span>
            </div>
          </Link>

          <nav aria-label="Landing navigation" className="cw-landing-nav-links" style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: '0.875rem', fontWeight: 500, color: 'var(--cw-slate)' }}>
            <a href="#benefits">Benefits</a>
            <a href="#process">How It Works</a>
            <a href="#transparency">Trust & Security</a>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {user ? (
              <Link to="/dashboard" className="cw-btn cw-btn-primary">Open Dashboard</Link>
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
        <section style={{ padding: '72px 0 64px', background: 'var(--cw-bg)', borderBottom: '1px solid var(--cw-border)' }}>
          <div className="cw-container cw-hero-grid">
            <div>
              <span className="cw-badge cw-badge-info" style={{ marginBottom: 18 }}>
                <span className="cw-badge-dot" aria-hidden="true" /> Responsible Digital Underwriting
              </span>
              <h1 style={{ fontSize: 'var(--cw-text-4xl)', fontWeight: 800, color: 'var(--cw-heading)', lineHeight: 1.12, letterSpacing: '-0.03em' }}>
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
              <div style={{ marginTop: 24, display: 'flex', gap: 20, flexWrap: 'wrap', fontSize: '0.8125rem', color: 'var(--cw-text-muted)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle2 size={15} style={{ color: 'var(--cw-success-solid)' }} /> No automated denials
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Lock size={15} style={{ color: 'var(--cw-primary)' }} /> Encrypted document vault
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={15} style={{ color: 'var(--cw-warn-solid)' }} /> 1–3 day underwriting SLA
                </span>
              </div>
            </div>

            {/* Editorial Banking Snapshot Card */}
            <div className="cw-card" style={{ padding: 26, boxShadow: 'var(--cw-shadow-md)' }}>
              <div className="cw-row-between" style={{ paddingBottom: 14, borderBottom: '1px solid var(--cw-border)' }}>
                <div>
                  <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--cw-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Illustrative Underwriting Preview
                  </p>
                  <p style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--cw-heading)', marginTop: 2 }}>
                    Affordability & Decision Checkpoints
                  </p>
                </div>
                <span className="cw-badge cw-badge-success">Human Verified</span>
              </div>

              <div className="cw-grid-2" style={{ marginTop: 18 }}>
                <div className="cw-card-muted">
                  <span className="cw-field-hint">Authoritative DTI Target</span>
                  <p className="cw-tabular" style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--cw-heading)', marginTop: 2 }}>&le; 35.0%</p>
                </div>
                <div className="cw-card-muted">
                  <span className="cw-field-hint">Supported Docs</span>
                  <p style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--cw-heading)', marginTop: 2 }}>PDF / PNG / JPG</p>
                </div>
              </div>

              <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  'Server-computed Debt-to-Income verification',
                  'Sensitive attributes excluded from ML risk scoring',
                  'Mandatory written rationale on every underwriting decision',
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
        <section id="benefits" style={{ padding: '64px 0', borderBottom: '1px solid var(--cw-border)' }}>
          <div className="cw-container">
            <div style={{ maxWidth: 600, marginBottom: 32 }}>
              <p style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--cw-primary)' }}>
                Why CreditWise
              </p>
              <h2 style={{ fontSize: 'var(--cw-text-2xl)', fontWeight: 700, color: 'var(--cw-heading)', marginTop: 6 }}>
                Built like modern banking infrastructure
              </h2>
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
        <section id="process" style={{ padding: '64px 0', background: 'var(--cw-bg)', borderBottom: '1px solid var(--cw-border)' }}>
          <div className="cw-container">
            <div style={{ maxWidth: 620, marginBottom: 32 }}>
              <p style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--cw-primary)' }}>
                Application Process
              </p>
              <h2 style={{ fontSize: 'var(--cw-text-2xl)', fontWeight: 700, color: 'var(--cw-heading)', marginTop: 6 }}>
                Four clear steps from inquiry to decision
              </h2>
            </div>

            <div className="cw-grid-4">
              {PROCESS_STEPS.map((item) => (
                <div key={item.step} className="cw-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <span className="cw-mono" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--cw-primary)' }}>STEP {item.step}</span>
                  <h3 style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--cw-heading)' }}>{item.title}</h3>
                  <p className="cw-page-sub" style={{ marginTop: 0 }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Transparency Banner */}
        <section id="transparency" style={{ padding: '56px 0' }}>
          <div className="cw-container">
            <div className="cw-card" style={{ background: 'var(--cw-navy)', color: '#F8FAFC', borderColor: '#1D2939', padding: '36px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 24 }}>
              <div style={{ maxWidth: 620 }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', fontWeight: 600, color: '#93C5FD', marginBottom: 8 }}>
                  <Layers size={15} /> Security & Transparency Guarantee
                </div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Ready to submit your loan application?</h2>
                <p style={{ marginTop: 8, fontSize: '0.9375rem', color: '#CBD5E1' }}>
                  Create your customer account to calculate affordability, upload verification documents, and track underwriting milestones live.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <Link to="/register" className="cw-btn cw-btn-primary cw-btn-lg">Create Account</Link>
                <Link to="/login" className="cw-btn cw-btn-secondary cw-btn-lg">Sign In</Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer style={{ background: 'var(--cw-surface)', borderTop: '1px solid var(--cw-border)', padding: '32px 0' }}>
        <div className="cw-container cw-row-between">
          <div>
            <p style={{ fontWeight: 700, color: 'var(--cw-heading)' }}>CreditWise Financial Systems</p>
            <p className="cw-field-hint">Decision-support risk platform · Human underwriting governance</p>
          </div>
          <div style={{ display: 'flex', gap: 20, fontSize: '0.85rem', color: 'var(--cw-slate)' }}>
            <Link to="/login">Customer Sign In</Link>
            <Link to="/register">Register</Link>
            <Link to="/forgot-password">Reset Password</Link>
            <Link to="/support" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <HelpCircle size={14} /> Support
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
