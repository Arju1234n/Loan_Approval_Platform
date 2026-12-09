import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ShieldCheck, FileCheck2, Clock, CheckCircle2, ArrowRight,
  Lock, Scale, Layers, Calculator, Menu, X, Activity, Sparkles,
} from 'lucide-react'
import { formatINR, formatPercent, calculateEstimatedEmi, calculateDtiPreview } from '../shared/utils'
import { useAuth } from '../hooks/useAuth'
import { useScrollReveal } from '../hooks/useScrollReveal'
import Logo from '../components/Logo'

const PROCESS_STEPS = [
  {
    step: '01',
    tag: '~2 min',
    title: 'Personal & Income Profile',
    desc: 'Enter household earnings, employer category, and residence context inside a clean guided workspace.',
  },
  {
    step: '02',
    tag: 'Real-time',
    title: 'Affordability & EMI Preview',
    desc: 'Inspect estimated monthly EMI and projected Debt-to-Income against the 35% benchmark before submitting.',
  },
  {
    step: '03',
    tag: 'Signature-checked',
    title: 'Protected Document Vault',
    desc: 'Attach verified PDF, PNG, or JPG income and collateral proofs scoped strictly to your borrower account.',
  },
  {
    step: '04',
    tag: '1–3 days SLA',
    title: 'Human Underwriter Review',
    desc: 'Licensed lending specialists review calibrated signals and issue a clear, written lending decision.',
  },
]

const ELIGIBILITY_SPECS = [
  { label: 'Applicant Age Range', value: '19 – 99 years', note: 'Verified adult legal capacity' },
  { label: 'Credit Score Scale', value: '300 – 900 range', note: 'Evaluated alongside income & assets' },
  { label: 'Target DTI Benchmark', value: '≤ 35.0% recommended', note: 'Recomputed authoritatively server-side' },
  { label: 'Repayment Tenures', value: '1 – 360 months', note: 'Flexible amortization terms' },
  { label: 'Document Vault Formats', value: 'PDF, PNG, JPG (≤ 5 MB)', note: 'Magic-byte verified on upload' },
]

function RevealSection({ id, className = '', style, children }) {
  const [ref, visible] = useScrollReveal()
  return (
    <section
      id={id}
      ref={ref}
      className={`${className} cw-reveal${visible ? ' visible' : ''}`.trim()}
      style={style}
    >
      {children}
    </section>
  )
}

export default function LandingPage() {
  const { user } = useAuth()
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [simAmount, setSimAmount] = useState(600000)
  const [simTerm, setSimTerm] = useState(36)
  const [simIncome, setSimIncome] = useState(95000)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const estimatedEmi = calculateEstimatedEmi({ loanAmount: simAmount, loanTerm: simTerm })
  const projectedDti = calculateDtiPreview({
    income: simIncome,
    loanAmount: simAmount,
    loanTerm: simTerm,
  })
  const dtiHealthy = projectedDti !== null && projectedDti <= 0.35
  const totalPayable = estimatedEmi * simTerm
  const estimatedInterest = Math.max(0, totalPayable - simAmount)
  const principalRatio = totalPayable > 0 ? Math.round((simAmount / totalPayable) * 100) : 100

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cw-surface)', display: 'flex', flexDirection: 'column' }}>
      {/* Sticky Scroll-Aware Navbar */}
      <header className={`cw-landing-header${scrolled ? ' scrolled' : ''}`}>
        <div className="cw-container" style={{ height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <Link to="/" aria-label="CreditWise Home">
            <Logo subtitle="Digital Lending Platform" />
          </Link>

          <nav
            aria-label="Landing navigation"
            className="cw-landing-nav-links"
            style={{ display: 'flex', alignItems: 'center', gap: 28, fontSize: '0.875rem', fontWeight: 500 }}
          >
            <a href="#benefits">Benefits</a>
            <a href="#process">How It Works</a>
            <a href="#eligibility">Eligibility</a>
            <a href="#security">Security</a>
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
            <button
              type="button"
              className="cw-btn cw-btn-ghost cw-btn-sm cw-mobile-toggle"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile landing navigation"
            style={{
              borderTop: '1px solid var(--cw-border)',
              background: 'var(--cw-surface)',
              padding: '14px 16px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              fontSize: '0.9rem',
              fontWeight: 500,
              color: 'var(--cw-secondary)',
            }}
          >
            <a href="#benefits" onClick={() => setMobileMenuOpen(false)}>Benefits</a>
            <a href="#process" onClick={() => setMobileMenuOpen(false)}>How It Works</a>
            <a href="#eligibility" onClick={() => setMobileMenuOpen(false)}>Eligibility</a>
            <a href="#security" onClick={() => setMobileMenuOpen(false)}>Security</a>
            {!user && (
              <div style={{ display: 'flex', gap: 8, paddingTop: 8, borderTop: '1px solid var(--cw-border-subtle)' }}>
                <Link to="/login" className="cw-btn cw-btn-secondary cw-btn-sm" style={{ flex: 1 }} onClick={() => setMobileMenuOpen(false)}>
                  Sign In
                </Link>
                <Link to="/register" className="cw-btn cw-btn-primary cw-btn-sm" style={{ flex: 1 }} onClick={() => setMobileMenuOpen(false)}>
                  Apply for Loan
                </Link>
              </div>
            )}
          </nav>
        )}
      </header>

      <main style={{ flex: 1 }}>
        {/* Split Hero Section */}
        <section className="cw-landing-hero">
          <div className="cw-container cw-hero-grid cw-enter">
            <div>
              <span className="cw-badge cw-badge-info" style={{ marginBottom: 18 }}>
                <span className="cw-badge-dot" aria-hidden="true" /> Responsible Digital Underwriting
              </span>
              <h1 style={{ fontSize: 'clamp(2.15rem, 4.1vw, 3.05rem)', fontWeight: 800, color: 'var(--cw-heading)', lineHeight: 1.07, letterSpacing: '-0.035em' }}>
                Borrow Smarter. Move Forward with Confidence.
              </h1>
              <p style={{ marginTop: 18, fontSize: 'var(--cw-text-lg)', color: 'var(--cw-slate)', lineHeight: 1.65, maxWidth: 530 }}>
                Clear, transparent loan applications built around real affordability — complete with server-verified DTI checks, protected document submission, and human-reviewed underwriting.
              </p>

              <div style={{ marginTop: 28, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link to={user ? '/apply' : '/register'} className="cw-btn cw-btn-primary cw-btn-lg">
                  Apply for Loan <ArrowRight size={16} />
                </Link>
                <a href="#process" className="cw-btn cw-btn-secondary cw-btn-lg">
                  Explore How It Works
                </a>
              </div>

              <div style={{ marginTop: 28, display: 'flex', gap: 22, flexWrap: 'wrap', fontSize: '0.82rem', color: 'var(--cw-text-muted)', fontWeight: 500 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle2 size={15} style={{ color: 'var(--cw-success-solid)' }} /> No automated denials
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Lock size={15} style={{ color: 'var(--cw-primary)' }} /> Owner-scoped document vault
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={15} style={{ color: 'var(--cw-warn-solid)' }} /> 1–3 business day SLA
                </span>
              </div>
            </div>

            {/* Right: Custom CreditWise Loan Dashboard Preview */}
            <div className="cw-hero-stage" aria-label="Interactive CreditWise loan preview">
              <div className="cw-hero-preview-card">
                <div className="cw-row-between" style={{ paddingBottom: 14, marginBottom: 16, borderBottom: '1px solid var(--cw-border-subtle)' }}>
                  <div>
                    <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--cw-primary)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Calculator size={13} /> Affordability Preview
                    </p>
                    <p style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--cw-heading)', marginTop: 2 }}>
                      Interactive EMI &amp; DTI Estimator
                    </p>
                  </div>
                  <span className={`cw-badge ${dtiHealthy ? 'cw-badge-success' : 'cw-badge-warn'}`}>
                    <span className="cw-badge-dot" aria-hidden="true" />
                    {dtiHealthy ? 'Within 35% DTI Target' : 'Elevated Debt Load'}
                  </span>
                </div>

                {/* Principal Visualization Bar */}
                <div style={{ marginBottom: 18 }}>
                  <div className="cw-row-between" style={{ marginBottom: 6 }}>
                    <label htmlFor="landing-amount" className="cw-label" style={{ margin: 0 }}>Requested Loan Amount</label>
                    <strong className="cw-tabular" style={{ color: 'var(--cw-heading)', fontSize: '1.05rem' }}>{formatINR(simAmount)}</strong>
                  </div>
                  <input
                    id="landing-amount"
                    type="range"
                    min="100000"
                    max="2500000"
                    step="25000"
                    value={simAmount}
                    onChange={(e) => setSimAmount(Number(e.target.value))}
                    className="cw-range"
                  />
                  <div className="cw-row-between" style={{ marginTop: 6, fontSize: '0.72rem', color: 'var(--cw-text-muted)' }}>
                    <span>Principal share: <strong className="cw-tabular">{principalRatio}%</strong></span>
                    <span>Est. interest (10.5% APR): <strong className="cw-tabular">{formatINR(estimatedInterest)}</strong></span>
                  </div>
                  <div className="cw-meter-track" style={{ marginTop: 6, height: 6 }} aria-hidden="true">
                    <div style={{ width: `${principalRatio}%`, height: '100%', background: 'var(--cw-primary)', transition: 'width 0.2s ease' }} />
                  </div>
                </div>

                <div className="cw-grid-2" style={{ gap: 14, marginBottom: 16 }}>
                  <div>
                    <div className="cw-row-between" style={{ marginBottom: 6 }}>
                      <label htmlFor="landing-term" className="cw-label" style={{ margin: 0 }}>Term Length</label>
                      <strong className="cw-tabular" style={{ color: 'var(--cw-heading)', fontSize: '0.88rem' }}>{simTerm} mo</strong>
                    </div>
                    <input
                      id="landing-term"
                      type="range"
                      min="12"
                      max="120"
                      step="6"
                      value={simTerm}
                      onChange={(e) => setSimTerm(Number(e.target.value))}
                      className="cw-range"
                    />
                  </div>
                  <div>
                    <div className="cw-row-between" style={{ marginBottom: 6 }}>
                      <label htmlFor="landing-income" className="cw-label" style={{ margin: 0 }}>Monthly Income</label>
                      <strong className="cw-tabular" style={{ color: 'var(--cw-heading)', fontSize: '0.88rem' }}>{formatINR(simIncome)}</strong>
                    </div>
                    <input
                      id="landing-income"
                      type="range"
                      min="25000"
                      max="300000"
                      step="5000"
                      value={simIncome}
                      onChange={(e) => setSimIncome(Number(e.target.value))}
                      className="cw-range"
                    />
                  </div>
                </div>

                <div className="cw-kv-grid" style={{ marginBottom: 14 }}>
                  <div className="cw-kv-item">
                    <span className="cw-kv-label">Estimated Monthly EMI</span>
                    <span className="cw-kv-value" style={{ fontSize: '1.22rem', color: 'var(--cw-primary)' }}>{formatINR(estimatedEmi)}/mo</span>
                  </div>
                  <div className="cw-kv-item">
                    <span className="cw-kv-label">Projected DTI Ratio</span>
                    <span className="cw-kv-value" style={{ fontSize: '1.22rem', color: dtiHealthy ? 'var(--cw-success)' : 'var(--cw-warn)' }}>
                      {projectedDti !== null ? formatPercent(projectedDti) : '—'}
                    </span>
                  </div>
                </div>

                {/* Live Underwriting Progress Strip */}
                <div style={{ paddingTop: 12, borderTop: '1px solid var(--cw-border-subtle)' }}>
                  <div className="cw-row-between" style={{ marginBottom: 8 }}>
                    <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--cw-text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Application Milestone Flow
                    </span>
                    <span className="cw-mono" style={{ fontSize: '0.72rem', color: 'var(--cw-primary)', fontWeight: 600 }}>4 Stages</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 }}>
                    {['Profile', 'DTI Check', 'Vault Docs', 'Decision'].map((stage, i) => (
                      <div
                        key={stage}
                        style={{
                          padding: '6px 8px',
                          borderRadius: 6,
                          border: '1px solid',
                          borderColor: i < 2 ? 'var(--cw-success-border)' : (i === 2 ? 'var(--cw-primary-border)' : 'var(--cw-border)'),
                          background: i < 2 ? 'var(--cw-success-bg)' : (i === 2 ? 'var(--cw-primary-soft)' : 'var(--cw-surface-muted)'),
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          color: 'var(--cw-heading)',
                          textAlign: 'center',
                        }}
                      >
                        {stage}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Floating Financial UI Elements */}
              <div className="cw-float-strip">
                <div className="cw-float-chip">
                  <span className="cw-kpi-icon cw-kpi-icon-success" aria-hidden="true"><Activity size={16} /></span>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: '0.72rem', color: 'var(--cw-text-muted)', fontWeight: 600 }}>DTI Benchmark</p>
                    <p className="cw-tabular" style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--cw-heading)' }}>&le; 35.0% Target</p>
                  </div>
                </div>
                <div className="cw-float-chip">
                  <span className="cw-kpi-icon cw-kpi-icon-blue" aria-hidden="true"><ShieldCheck size={16} /></span>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: '0.72rem', color: 'var(--cw-text-muted)', fontWeight: 600 }}>Underwriting</p>
                    <p style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--cw-heading)' }}>100% Human Finality</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Trust & Metrics Strip */}
        <section className="cw-trust-strip" aria-label="Core platform guarantees">
          <div className="cw-container cw-trust-grid">
            <div className="cw-trust-item">
              <span className="cw-kpi-icon cw-kpi-icon-blue" aria-hidden="true"><ShieldCheck size={17} /></span>
              <div>
                <p style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Human-Reviewed Underwriting</p>
                <p className="cw-field-hint" style={{ marginTop: 2 }}>Licensed specialists confirm every decision with written rationale.</p>
              </div>
            </div>
            <div className="cw-trust-item">
              <span className="cw-kpi-icon cw-kpi-icon-success" aria-hidden="true"><FileCheck2 size={17} /></span>
              <div>
                <p style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Secure Document Vault</p>
                <p className="cw-field-hint" style={{ marginTop: 2 }}>Magic-byte validated PDF, PNG &amp; JPG proofs isolated per borrower.</p>
              </div>
            </div>
            <div className="cw-trust-item">
              <span className="cw-kpi-icon cw-kpi-icon-navy" aria-hidden="true"><Calculator size={17} /></span>
              <div>
                <p style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Transparent Affordability Checks</p>
                <p className="cw-field-hint" style={{ marginTop: 2 }}>Real-time EMI preview paired with authoritative server-side DTI.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Differentiated Benefits Bento Section */}
        <RevealSection id="benefits" className="cw-landing-section">
          <div className="cw-container">
            <div style={{ maxWidth: 620, marginBottom: 34 }}>
              <p className="cw-page-eyebrow">Why CreditWise</p>
              <h2 className="cw-page-title">Designed like modern banking infrastructure</h2>
              <p className="cw-page-sub">Built for borrower clarity, verifiable calculations, and accountable underwriting decisions.</p>
            </div>

            <div className="cw-bento-grid">
              <div className="cw-card cw-card-lg cw-bento-featured">
                <div>
                  <span className="cw-badge cw-badge-info" style={{ marginBottom: 14 }}>
                    <Sparkles size={12} /> Decision Transparency
                  </span>
                  <h3 style={{ fontSize: '1.28rem', fontWeight: 700, lineHeight: 1.25 }}>
                    Risk scoring supports humans — it never auto-declines your future.
                  </h3>
                  <p style={{ marginTop: 12, color: '#CBD5E1', fontSize: '0.9rem', lineHeight: 1.65 }}>
                    Our calibrated scoring model surfaces affordability insights while protecting sensitive demographic fields from scoring features. Licensed underwriters review every dossier before issuing a final outcome.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', paddingTop: 14, borderTop: '1px solid rgba(255,255,255,0.1)', fontSize: '0.8rem', color: '#94A3B8' }}>
                  <span>&bull; Written decision notes</span>
                  <span>&bull; Direct info-request replies</span>
                </div>
              </div>

              <div className="cw-card cw-card-interactive" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 18 }}>
                <div>
                  <div className="cw-kpi-icon cw-kpi-icon-blue" style={{ marginBottom: 14 }}>
                    <Calculator size={18} />
                  </div>
                  <h3 style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Live EMI &amp; DTI Clarity</h3>
                  <p className="cw-page-sub" style={{ marginTop: 8 }}>
                    See monthly installments and Debt-to-Income load while filling out your application — then get authoritative server verification on submission.
                  </p>
                </div>
                <span className="cw-mono" style={{ fontSize: '0.75rem', color: 'var(--cw-primary)', fontWeight: 600 }}>
                  Idempotent submission protection
                </span>
              </div>

              <div className="cw-card cw-card-interactive" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 18 }}>
                <div>
                  <div className="cw-kpi-icon cw-kpi-icon-success" style={{ marginBottom: 14 }}>
                    <Scale size={18} />
                  </div>
                  <h3 style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Fairness-Audited &amp; Trackable</h3>
                  <p className="cw-page-sub" style={{ marginTop: 8 }}>
                    Track every milestone live in your status timeline, upload supporting documents securely, and receive instant inbox updates.
                  </p>
                </div>
                <span className="cw-mono" style={{ fontSize: '0.75rem', color: 'var(--cw-success)', fontWeight: 600 }}>
                  Real-time milestone updates
                </span>
              </div>
            </div>
          </div>
        </RevealSection>

        {/* How It Works: Connected 4-Step Journey */}
        <RevealSection id="process" className="cw-landing-section" style={{ background: 'var(--cw-bg)' }}>
          <div className="cw-container">
            <div className="cw-row-between" style={{ marginBottom: 34, alignItems: 'flex-end' }}>
              <div style={{ maxWidth: 620 }}>
                <p className="cw-page-eyebrow">How It Works</p>
                <h2 className="cw-page-title">Four guided steps from application to decision</h2>
                <p className="cw-page-sub">Clear checkpoints with zero guesswork at every stage.</p>
              </div>
              <Link to={user ? '/apply' : '/register'} className="cw-btn cw-btn-secondary">
                Start Step 01 <ArrowRight size={15} />
              </Link>
            </div>

            <div className="cw-journey-rail">
              {PROCESS_STEPS.map((item, idx) => (
                <div key={item.step} className="cw-journey-step">
                  <div className="cw-journey-connector">
                    <span className="cw-mono cw-badge cw-badge-info">STEP {item.step}</span>
                    {idx < PROCESS_STEPS.length - 1 && <span className="cw-journey-line" aria-hidden="true" />}
                    <span className="cw-mono cw-field-hint">{item.tag}</span>
                  </div>
                  <h3 style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--cw-heading)' }}>{item.title}</h3>
                  <p className="cw-page-sub" style={{ marginTop: 0 }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </RevealSection>

        {/* Eligibility & Security */}
        <RevealSection id="eligibility" className="cw-landing-section">
          <div className="cw-container">
            <div className="cw-grid-2" style={{ alignItems: 'stretch' }}>
              <div className="cw-card">
                <p className="cw-page-eyebrow">Eligibility Standards</p>
                <h2 className="cw-card-title" style={{ fontSize: '1.22rem' }}>Clear borrower criteria up front</h2>
                <p className="cw-page-sub" style={{ marginBottom: 18 }}>
                  All requirements are validated cleanly step-by-step during your application.
                </p>
                <div className="cw-kv-grid" style={{ gridTemplateColumns: '1fr' }}>
                  {ELIGIBILITY_SPECS.map((item) => (
                    <div key={item.label} className="cw-kv-item" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                      <div>
                        <span style={{ fontSize: '0.88rem', color: 'var(--cw-heading)', fontWeight: 600, display: 'block' }}>{item.label}</span>
                        <span className="cw-field-hint">{item.note}</span>
                      </div>
                      <strong className="cw-tabular" style={{ fontSize: '0.86rem', color: 'var(--cw-primary)', whiteSpace: 'nowrap' }}>{item.value}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div
                id="security"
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
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#93C5FD', marginBottom: 12 }}>
                    <Layers size={15} /> Security &amp; Governance Architecture
                  </div>
                  <h2 style={{ fontSize: '1.52rem', fontWeight: 700, lineHeight: 1.24 }}>
                    Strict role isolation, verified uploads, and accountable decisions.
                  </h2>
                  <p style={{ marginTop: 12, color: '#CBD5E1', fontSize: '0.92rem', lineHeight: 1.65 }}>
                    Borrower accounts run on dedicated customer JWTs separated from internal underwriting staff. Uploaded documents undergo file-signature verification and immutable decision logs preserve accountability.
                  </p>

                  <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {[
                      'Isolated borrower session scope (`user` role RBAC)',
                      'Magic-byte inspection for PDF, PNG & JPG vault uploads',
                      'Append-only compliance ledger on every underwriting review',
                    ].map((pt) => (
                      <div key={pt} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.85rem', color: '#E2E8F0' }}>
                        <CheckCircle2 size={15} style={{ color: '#10B981', flexShrink: 0 }} />
                        <span>{pt}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <Link to={user ? '/apply' : '/register'} className="cw-btn cw-btn-primary cw-btn-lg">
                    Apply for Loan <ArrowRight size={16} />
                  </Link>
                  <Link to="/login" className="cw-btn cw-btn-secondary cw-btn-lg">
                    Borrower Sign In
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </RevealSection>

        {/* Final Conversion Banner */}
        <section style={{ background: 'var(--cw-bg)', padding: '56px 0', borderBottom: '1px solid var(--cw-border)' }}>
          <div className="cw-container">
            <div className="cw-card cw-card-lg cw-row-between" style={{ padding: '30px 32px' }}>
              <div style={{ maxWidth: 560 }}>
                <p className="cw-page-eyebrow">Ready to Begin</p>
                <h2 className="cw-page-title">Preview your affordability and apply in minutes.</h2>
                <p className="cw-page-sub" style={{ marginTop: 6 }}>
                  Create your borrower account to calculate live EMI, submit documents, and track underwriting milestones.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link to="/login" className="cw-btn cw-btn-secondary cw-btn-lg">Sign In</Link>
                <Link to={user ? '/apply' : '/register'} className="cw-btn cw-btn-primary cw-btn-lg">
                  Start Loan Application <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer style={{ background: 'var(--cw-surface)', padding: '44px 0' }}>
        <div className="cw-container">
          <div className="cw-row-between" style={{ alignItems: 'flex-start', gap: 32 }}>
            <div style={{ maxWidth: 320 }}>
              <Logo subtitle="Digital Lending Platform" />
              <p className="cw-field-hint" style={{ marginTop: 12, lineHeight: 1.6 }}>
                Responsible consumer lending built with server-verified DTI calculation, protected document vaults, and human-led underwriting.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap', fontSize: '0.84rem', color: 'var(--cw-secondary)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <strong style={{ color: 'var(--cw-heading)', fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Customer Portal</strong>
                <Link to="/register">Apply for Loan</Link>
                <Link to="/login">Customer Sign In</Link>
                <Link to="/forgot-password">Password Recovery</Link>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <strong style={{ color: 'var(--cw-heading)', fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Platform</strong>
                <a href="#benefits">Benefits</a>
                <a href="#process">How It Works</a>
                <a href="#eligibility">Eligibility</a>
                <a href="#security">Security</a>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <strong style={{ color: 'var(--cw-heading)', fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Commitments</strong>
                <span>Human Final Decisions</span>
                <span>Owner-Scoped Document Vault</span>
                <span>1–3 Day Underwriting SLA</span>
              </div>
            </div>
          </div>
          <div style={{ marginTop: 32, paddingTop: 20, borderTop: '1px solid var(--cw-border)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, fontSize: '0.78rem', color: 'var(--cw-text-muted)' }}>
            <span>CreditWise Digital Lending &middot; Human-Reviewed Underwriting</span>
            <span>Customer Banking Portal</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
