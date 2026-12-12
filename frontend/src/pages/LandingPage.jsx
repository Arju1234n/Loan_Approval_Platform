import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, Calculator, Check, CheckCircle2, ChevronDown, Clock,
  FileCheck2, Lock, Menu, ShieldCheck, Sparkles, UploadCloud, X,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { calculateDtiPreview, calculateEstimatedEmi, formatINR, formatPercent } from '../shared/utils'
import Logo from '../components/Logo'
import LoanCalculators from '../components/LoanCalculators'

const SCENARIOS = [
  {
    id: 'personal',
    label: 'Personal',
    purpose: 'Home Renovation & Personal',
    amount: 450000,
    term: 36,
    rate: 10.5,
    income: 95000,
    existingDebt: 8000,
  },
  {
    id: 'home',
    label: 'Home Equity',
    purpose: 'Residential Expansion',
    amount: 1800000,
    term: 120,
    rate: 9.25,
    income: 165000,
    existingDebt: 14000,
  },
  {
    id: 'business',
    label: 'Business',
    purpose: 'Working Capital & Equipment',
    amount: 950000,
    term: 48,
    rate: 11.25,
    income: 140000,
    existingDebt: 12000,
  },
]

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Model Affordability',
    desc: 'Preview monthly installments and Debt-to-Income headroom with live calculators before submitting an application.',
  },
  {
    step: '02',
    title: 'Apply in Four Steps',
    desc: 'Share personal details, income, existing obligations and requested terms through a guided form with instant checks.',
  },
  {
    step: '03',
    title: 'Upload Proof Securely',
    desc: 'Attach income statements and supporting documents directly inside an access-controlled borrower vault.',
  },
  {
    step: '04',
    title: 'Follow Written Review',
    desc: 'Track review milestones live and receive clear written feedback confirmed by a licensed human underwriter.',
  },
]

const ELIGIBILITY_ITEMS = [
  {
    title: 'Residency & Age Verification',
    detail: 'Borrowers must meet minimum legal age requirements and verify identity during account onboarding.',
  },
  {
    title: 'DTI <= 35% Comfort Guideline',
    detail: 'Combined existing obligations plus estimated monthly EMI ideally stay within 35% of verified monthly income.',
  },
  {
    title: 'Document Integrity',
    detail: 'Supporting PDF, PNG or JPG income and collateral files remain encrypted and scoped strictly to your review team.',
  },
  {
    title: 'Human Final Sign-Off',
    detail: 'Quantitative risk models assist triage, while every approval, decline or info request is decided by human staff.',
  },
]

const FAQS = [
  {
    q: 'How long does underwriting review typically take?',
    a: 'Complete applications with verified supporting files are usually reviewed within 1 to 3 business days. Status updates appear directly in your portal and email notifications.',
  },
  {
    q: 'Will modeling EMI or eligibility affect my credit standing?',
    a: 'No. The interactive calculators on this site and inside your portal run locally for planning purposes with zero external inquiries.',
  },
  {
    q: 'Can an underwriter request additional documents after I submit?',
    a: 'Yes. If clarification is needed, your status switches to Information Requested and you can upload follow-up files or reply directly from Application Details.',
  },
  {
    q: 'How is customer account access separated from underwriting staff?',
    a: 'Customer portals and internal administrator operations run on role-scoped JWT endpoints, ensuring customer credentials cannot access staff consoles.',
  },
]

function HeroProductStage() {
  const [scenarioIdx, setScenarioIdx] = useState(0)
  const active = SCENARIOS[scenarioIdx]
  const emi = calculateEstimatedEmi({
    loanAmount: active.amount,
    loanTerm: active.term,
    annualRatePercent: active.rate,
  })
  const dti = calculateDtiPreview({
    income: active.income,
    monthlyDebtObligations: active.existingDebt,
    loanAmount: active.amount,
    loanTerm: active.term,
  })
  const dtiHealthy = dti !== null && dti <= 0.35

  return (
    <div className="cw-hero-stage-modern">
      <div className="cw-hero-glow" aria-hidden="true" />

      <div className="cw-hero-card-main">
        <div className="cw-row-between" style={{ paddingBottom: 14, borderBottom: '1px solid var(--cw-border-subtle)' }}>
          <div>
            <span className="cw-eyebrow-pill">
              <span className="cw-live-dot" aria-hidden="true" />
              Interactive Scenario Preview
            </span>
            <p style={{ marginTop: 6, fontWeight: 700, color: 'var(--cw-heading)', fontSize: '0.95rem' }}>
              {active.purpose}
            </p>
          </div>
          <div className="cw-scenario-tabs" role="tablist" aria-label="Illustrative loan scenarios">
            {SCENARIOS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={scenarioIdx === idx}
                className={`cw-scenario-tab${scenarioIdx === idx ? ' active' : ''}`}
                onClick={() => setScenarioIdx(idx)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="cw-hero-metric-grid">
          <div className="cw-hero-metric-box">
            <span className="cw-kv-label">Requested Principal</span>
            <strong className="cw-tabular cw-hero-metric-num">{formatINR(active.amount)}</strong>
            <span className="cw-field-hint">{active.term} months &middot; {active.rate}% APR</span>
          </div>
          <div className="cw-hero-metric-box cw-hero-metric-box-accent">
            <span className="cw-kv-label" style={{ color: '#CBD5E1' }}>Estimated Monthly EMI</span>
            <strong className="cw-tabular cw-hero-metric-num" style={{ color: '#FFFFFF' }}>
              {formatINR(emi)}
            </strong>
            <span className="cw-field-hint" style={{ color: '#93C5FD' }}>Sample monthly schedule</span>
          </div>
        </div>

        <div className="cw-hero-dti-bar-wrap">
          <div className="cw-row-between" style={{ fontSize: '0.78rem' }}>
            <span style={{ color: 'var(--cw-text-secondary)', fontWeight: 600 }}>Projected DTI Ratio</span>
            <span className={`cw-badge ${dtiHealthy ? 'cw-badge-success' : 'cw-badge-info'}`}>
              <span className="cw-badge-dot" aria-hidden="true" />
              {formatPercent(dti)} &middot; {dtiHealthy ? 'Within <=35% Guide' : 'Standard Range'}
            </span>
          </div>
          <div className="cw-dti-gauge" style={{ marginTop: 8 }}>
            <div
              className="cw-dti-fill"
              style={{
                width: `${Math.min(100, (dti || 0) * 100)}%`,
                background: dtiHealthy ? 'var(--cw-success-solid)' : 'var(--cw-primary)',
              }}
            />
            <span className="cw-dti-benchmark" aria-hidden="true" />
          </div>
        </div>

        <div className="cw-hero-milestones" aria-hidden="true">
          <div className="cw-hero-milestone done">
            <CheckCircle2 size={14} />
            <span>4-Step Intake</span>
          </div>
          <div className="cw-hero-milestone done">
            <FileCheck2 size={14} />
            <span>Vault Attached</span>
          </div>
          <div className="cw-hero-milestone active">
            <Clock size={14} />
            <span>Human Review</span>
          </div>
        </div>
      </div>

      <div className="cw-hero-float-row" aria-hidden="true">
        <div className="cw-float-pill">
          <span className="cw-kpi-icon cw-kpi-icon-success" style={{ width: 32, height: 32 }}>
            <ShieldCheck size={16} />
          </span>
          <div>
            <p style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Human Underwriting</p>
            <p style={{ fontSize: '0.7rem', color: 'var(--cw-text-muted)' }}>Written decision rationale</p>
          </div>
        </div>
        <div className="cw-float-pill">
          <span className="cw-kpi-icon cw-kpi-icon-blue" style={{ width: 32, height: 32 }}>
            <Lock size={16} />
          </span>
          <div>
            <p style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Protected Vault</p>
            <p style={{ fontSize: '0.7rem', color: 'var(--cw-text-muted)' }}>Role-scoped document storage</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LandingPage() {
  const { user } = useAuth()
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)

  useScrollReveal('.cw-reveal')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="cw-site-wrap">
      {/* Frosted Sticky Commercial Header */}
      <header className={`cw-modern-nav${scrolled ? ' scrolled' : ''}`}>
        <div className="cw-container cw-modern-nav-inner">
          <Link to="/" aria-label="CreditWise Home" onClick={() => setMobileMenuOpen(false)}>
            <Logo subtitle="Digital Lending" />
          </Link>

          <nav className="cw-modern-nav-links" aria-label="Primary website navigation">
            <a href="#features">Platform</a>
            <a href="#calculator">Calculator</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#security">Governance</a>
            <a href="#faq">FAQ</a>
          </nav>

          <div className="cw-modern-nav-actions">
            {user && user.role === 'user' ? (
              <Link to="/dashboard" className="cw-btn cw-btn-primary cw-btn-sm">
                Open Dashboard <ArrowRight size={14} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="cw-btn cw-btn-ghost cw-btn-sm">Sign In</Link>
                <Link to="/register" className="cw-btn cw-btn-primary cw-btn-sm">
                  Get Started <ArrowRight size={14} />
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="cw-btn cw-btn-ghost cw-btn-sm cw-modern-menu-btn"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="cw-modern-mobile-drawer">
            <a href="#features" onClick={() => setMobileMenuOpen(false)}>Platform</a>
            <a href="#calculator" onClick={() => setMobileMenuOpen(false)}>EMI Calculator</a>
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>How It Works</a>
            <a href="#security" onClick={() => setMobileMenuOpen(false)}>Governance</a>
            <a href="#faq" onClick={() => setMobileMenuOpen(false)}>FAQ</a>
            <div style={{ display: 'flex', gap: 10, paddingTop: 10, borderTop: '1px solid var(--cw-border)' }}>
              {user && user.role === 'user' ? (
                <Link to="/dashboard" className="cw-btn cw-btn-primary cw-btn-block" onClick={() => setMobileMenuOpen(false)}>
                  Open Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" className="cw-btn cw-btn-secondary" style={{ flex: 1 }} onClick={() => setMobileMenuOpen(false)}>
                    Sign In
                  </Link>
                  <Link to="/register" className="cw-btn cw-btn-primary" style={{ flex: 1 }} onClick={() => setMobileMenuOpen(false)}>
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Spatial Light Fintech Hero */}
        <section className="cw-modern-hero">
          <div className="cw-container cw-modern-hero-grid">
            <div className="cw-modern-hero-copy">
              <div className="cw-hero-badge">
                <Sparkles size={13} style={{ color: 'var(--cw-primary)' }} />
                <span>Responsible Digital Lending Platform</span>
              </div>

              <h1 className="cw-hero-headline">
                Borrow Smarter.<br />Move Forward with Clarity.
              </h1>

              <p className="cw-hero-subcopy">
                Model your monthly repayment before you apply, complete a structured four-step origination
                flow, store verification documents privately, and follow human underwriting decisions live.
              </p>

              <div className="cw-hero-cta-row">
                <Link to={user && user.role === 'user' ? '/apply' : '/register'} className="cw-btn cw-btn-primary cw-btn-lg">
                  Apply for a Loan <ArrowRight size={16} />
                </Link>
                <a href="#calculator" className="cw-btn cw-btn-secondary cw-btn-lg">
                  <Calculator size={16} /> Estimate Payments
                </a>
              </div>

              <div className="cw-hero-checks">
                <span><Check size={14} className="cw-check-icon" /> Zero credit impact calculator</span>
                <span><Check size={14} className="cw-check-icon" /> Server-verified DTI checks</span>
                <span><Check size={14} className="cw-check-icon" /> Written human decisions</span>
              </div>
            </div>

            <HeroProductStage />
          </div>
        </section>

        {/* Bento Feature Architecture */}
        <section id="features" className="cw-modern-section">
          <div className="cw-container">
            <div className="cw-section-head cw-reveal">
              <p className="cw-page-eyebrow">Platform Capabilities</p>
              <h2 className="cw-section-title">Designed for transparent digital origination</h2>
              <p className="cw-section-sub">
                Every workflow keeps borrowers informed — combining live affordability modeling with structured underwriting communication.
              </p>
            </div>

            <div className="cw-modern-bento cw-reveal">
              {/* Wide Bento Card 1 */}
              <div className="cw-bento-card cw-bento-span-7">
                <div className="cw-bento-top">
                  <span className="cw-kpi-icon cw-kpi-icon-blue"><FileCheck2 size={18} /></span>
                  <span className="cw-badge cw-badge-info">Guided Origination</span>
                </div>
                <h3 className="cw-bento-title">Four-step application with live affordability validation</h3>
                <p className="cw-bento-desc">
                  Capture applicant details, employment income, existing monthly liabilities and loan parameters with clear progress indicators before submission.
                </p>
                <div className="cw-bento-preview-strip" aria-hidden="true">
                  {[
                    { num: '01', text: 'Applicant & KYC', state: 'done' },
                    { num: '02', text: 'Income Profile', state: 'done' },
                    { num: '03', text: 'Obligations', state: 'active' },
                    { num: '04', text: 'Final Review', state: 'next' },
                  ].map((s) => (
                    <div key={s.num} className={`cw-mini-step ${s.state}`}>
                      <span className="cw-mini-step-num">{s.num}</span>
                      <span>{s.text}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bento Card 2 */}
              <div className="cw-bento-card cw-bento-span-5">
                <div className="cw-bento-top">
                  <span className="cw-kpi-icon cw-kpi-icon-success"><UploadCloud size={18} /></span>
                  <span className="cw-badge cw-badge-success">Role-Isolated Vault</span>
                </div>
                <h3 className="cw-bento-title">Encrypted borrower document uploads</h3>
                <p className="cw-bento-desc">
                  Upload PDF, PNG or JPG income and identity files privately with instant underwriting availability.
                </p>
                <div className="cw-mini-file-list" aria-hidden="true">
                  <div className="cw-mini-file-row">
                    <span>Salary_Statement.pdf</span>
                    <span className="cw-badge cw-badge-success">Verified</span>
                  </div>
                  <div className="cw-mini-file-row">
                    <span>Bank_Summary_Q4.pdf</span>
                    <span className="cw-badge cw-badge-info">Attached</span>
                  </div>
                </div>
              </div>

              {/* Bento Card 3 */}
              <div className="cw-bento-card cw-bento-span-5 cw-bento-card-dark">
                <div className="cw-bento-top">
                  <span className="cw-kpi-icon" style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.14)', color: '#93C5FD' }}>
                    <ShieldCheck size={18} />
                  </span>
                  <span className="cw-badge" style={{ background: 'rgba(37,99,235,0.22)', color: '#93C5FD', borderColor: 'rgba(147,197,253,0.25)' }}>
                    Human Governance
                  </span>
                </div>
                <h3 className="cw-bento-title" style={{ color: '#FFFFFF' }}>
                  ML risk signals assist — human specialists decide
                </h3>
                <p className="cw-bento-desc" style={{ color: '#CBD5E1' }}>
                  Model confidence indicators support underwriter triage while licensed reviewers record written rationale on every approval, request or decline.
                </p>
              </div>

              {/* Bento Card 4 */}
              <div className="cw-bento-card cw-bento-span-7">
                <div className="cw-bento-top">
                  <span className="cw-kpi-icon cw-kpi-icon-navy"><Clock size={18} /></span>
                  <span className="cw-badge cw-badge-neutral">Live Audit Trail</span>
                </div>
                <h3 className="cw-bento-title">Transparent status milestones &amp; underwriter feedback</h3>
                <p className="cw-bento-desc">
                  Respond directly inside your portal if reviewers ask for clarifications — no scattered email chains or opaque waiting periods.
                </p>
                <div className="cw-mini-timeline" aria-hidden="true">
                  <span className="cw-mini-chip">Application Submitted</span>
                  <span className="cw-mini-arrow">&rarr;</span>
                  <span className="cw-mini-chip">Risk &amp; DTI Checked</span>
                  <span className="cw-mini-arrow">&rarr;</span>
                  <span className="cw-mini-chip active">Written Decision Published</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Calculator Section */}
        <section id="calculator" className="cw-modern-section cw-modern-section-tinted">
          <div className="cw-container cw-reveal">
            <LoanCalculators />
          </div>
        </section>

        {/* Connected Four-Step Process */}
        <section id="how-it-works" className="cw-modern-section">
          <div className="cw-container">
            <div className="cw-section-head cw-reveal">
              <p className="cw-page-eyebrow">Origination Workflow</p>
              <h2 className="cw-section-title">From payment simulation to written decision</h2>
              <p className="cw-section-sub">Four deliberate stages built for clarity, verification and accountability.</p>
            </div>

            <div className="cw-journey-rail cw-reveal">
              {PROCESS_STEPS.map((item) => (
                <article key={item.step} className="cw-journey-step">
                  <div className="cw-journey-connector">
                    <span className="cw-step-badge">{item.step}</span>
                    <span className="cw-journey-line" aria-hidden="true" />
                  </div>
                  <h3 style={{ fontFamily: 'var(--cw-font-display)', fontSize: '1.05rem', fontWeight: 700, color: 'var(--cw-heading)' }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--cw-text-secondary)', lineHeight: 1.6 }}>
                    {item.desc}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Eligibility & Governance + Interactive FAQ */}
        <section id="security" className="cw-modern-section cw-modern-section-tinted">
          <div className="cw-container cw-trust-editorial cw-reveal">
            <div>
              <p className="cw-page-eyebrow">Trust &amp; Eligibility</p>
              <h2 className="cw-section-title">Clear lending standards &amp; strict data separation</h2>
              <p className="cw-section-sub" style={{ marginBottom: 24 }}>
                Every application is assessed on transparent affordability principles and protected through role-scoped infrastructure.
              </p>

              <div className="cw-card" style={{ padding: '6px 22px' }}>
                {ELIGIBILITY_ITEMS.map((item) => (
                  <div key={item.title} className="cw-trust-row">
                    <CheckCircle2 size={18} style={{ color: 'var(--cw-success)', flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <h3 style={{ fontSize: '0.94rem', fontWeight: 700, color: 'var(--cw-heading)' }}>{item.title}</h3>
                      <p style={{ fontSize: '0.84rem', color: 'var(--cw-text-secondary)', marginTop: 3, lineHeight: 1.55 }}>
                        {item.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div id="faq">
              <p className="cw-page-eyebrow">Questions &amp; Answers</p>
              <h2 className="cw-section-title" style={{ marginBottom: 20 }}>Frequently asked questions</h2>

              <div className="cw-stack" style={{ gap: 10 }}>
                {FAQS.map((item, idx) => {
                  const open = openFaq === idx
                  return (
                    <div key={item.q} className="cw-faq-item" style={{ background: '#FFFFFF' }}>
                      <button
                        type="button"
                        className="cw-faq-trigger"
                        aria-expanded={open}
                        onClick={() => setOpenFaq(open ? -1 : idx)}
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          size={17}
                          style={{
                            flexShrink: 0,
                            color: 'var(--cw-text-muted)',
                            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition: 'transform 0.18s ease',
                          }}
                        />
                      </button>
                      {open && <p className="cw-faq-body">{item.a}</p>}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Conversion CTA Banner */}
        <section style={{ padding: '64px 0', background: '#FFFFFF' }}>
          <div className="cw-container cw-reveal">
            <div className="cw-cta-navy-card">
              <div style={{ maxWidth: 560 }}>
                <p className="cw-page-eyebrow" style={{ color: '#93C5FD' }}>Ready When You Are</p>
                <h2 style={{ fontFamily: 'var(--cw-font-display)', fontSize: 'clamp(1.6rem, 2.8vw, 2.2rem)', fontWeight: 700, color: '#FFFFFF', lineHeight: 1.2, letterSpacing: '-0.025em' }}>
                  Start your loan application on clear, upfront terms.
                </h2>
                <p style={{ marginTop: 10, color: '#CBD5E1', fontSize: '0.94rem', lineHeight: 1.6 }}>
                  Create an account in under a minute, save payment simulations and track underwriting updates from one portal.
                </p>
              </div>
              <div className="cw-row-center">
                <Link to="/register" className="cw-btn cw-btn-primary cw-btn-lg">
                  Create Account <ArrowRight size={16} />
                </Link>
                <Link to="/login" className="cw-btn cw-btn-secondary cw-btn-lg">
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Structured Commercial Footer */}
      <footer className="cw-modern-footer">
        <div className="cw-container">
          <div className="cw-modern-footer-grid">
            <div>
              <Logo subtitle="Digital Lending Platform" />
              <p style={{ marginTop: 12, fontSize: '0.84rem', color: 'var(--cw-text-muted)', maxWidth: 300, lineHeight: 1.6 }}>
                Structured customer origination, real-time affordability calculators and documented underwriting decisions.
              </p>
            </div>
            <div>
              <p className="cw-footer-col-title">Platform</p>
              <ul className="cw-footer-links">
                <li><a href="#features">Capabilities</a></li>
                <li><a href="#calculator">EMI Calculator</a></li>
                <li><a href="#how-it-works">Origination Process</a></li>
                <li><a href="#security">Governance &amp; FAQ</a></li>
              </ul>
            </div>
            <div>
              <p className="cw-footer-col-title">Customer Access</p>
              <ul className="cw-footer-links">
                <li><Link to="/login">Customer Sign In</Link></li>
                <li><Link to="/register">Create Account</Link></li>
                <li><Link to="/forgot-password">Reset Password</Link></li>
              </ul>
            </div>
          </div>

          <div className="cw-footer-bottom">
            <span>&copy; {new Date().getFullYear()} CreditWise Financial Technologies. All rights reserved.</span>
            <span>Customer Banking Portal &middot; Role-Isolated Access</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
