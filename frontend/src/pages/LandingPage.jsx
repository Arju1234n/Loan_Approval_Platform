import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ShieldCheck, FileCheck2, Clock, CheckCircle2, ArrowRight,
  Lock, Scale, Menu, X, ChevronDown, HelpCircle, LogOut, Calculator,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import { useScrollReveal } from '../hooks/useScrollReveal'
import Logo from '../components/Logo'
import CustomerLoginForm from '../components/CustomerLoginForm'
import LoanCalculators from '../components/LoanCalculators'

const KEY_BENEFITS = [
  'Check monthly EMI and Debt-to-Income affordability before applying',
  'Track underwriting progress and upload documents from one dashboard',
  'Every lending decision is reviewed by a specialist with written notes',
]

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Complete Your Profile',
    desc: 'Share basic personal, income and employment details in a short, structured workflow.',
  },
  {
    step: '02',
    title: 'Check Affordability',
    desc: 'Review your projected monthly EMI and Debt-to-Income ratio before submitting.',
  },
  {
    step: '03',
    title: 'Upload Supporting Files',
    desc: 'Attach salary slips, statements or collateral proofs securely inside your account.',
  },
  {
    step: '04',
    title: 'Receive Written Decision',
    desc: 'A lending specialist reviews your file and sends clear updates at each milestone.',
  },
]

const ELIGIBILITY_ITEMS = [
  { label: 'Applicant Age', value: '19 – 99 years' },
  { label: 'Credit Score Range', value: '300 – 900 scale' },
  { label: 'Target Debt-to-Income', value: '≤ 35.0% recommended' },
  { label: 'Repayment Terms', value: '1 – 360 months' },
  { label: 'Accepted Documents', value: 'PDF, PNG or JPG up to 5 MB' },
]

const LANDING_FAQS = [
  {
    q: 'How long does a loan review take?',
    a: 'Most completed applications are reviewed by a lending specialist within 1 to 3 business days. You receive an email and in-app alert whenever status changes.',
  },
  {
    q: 'Will CreditWise automatically decline my application?',
    a: 'No. Risk scoring highlights affordability signals for our underwriting team, and every final decision is made and documented by a human specialist.',
  },
  {
    q: 'What documents should I prepare?',
    a: 'Keep recent income proof, bank statements, or collateral details ready in PDF, PNG or JPG format (up to 5 MB per file).',
  },
]

function FinancialArchitectureIllustration() {
  return (
    <div
      aria-hidden="true"
      style={{
        marginTop: 22,
        padding: '16px 18px',
        borderRadius: 12,
        background: 'var(--cw-surface)',
        border: '1px solid var(--cw-border)',
        boxShadow: 'var(--cw-shadow-xs)',
      }}
    >
      <div className="cw-row-between" style={{ marginBottom: 10 }}>
        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--cw-heading)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
          Affordability &amp; Decision Overview
        </span>
        <span className="cw-badge cw-badge-success">DTI Benchmark ≤ 35%</span>
      </div>
      <svg viewBox="0 0 420 112" width="100%" height="auto" fill="none" role="presentation">
        <path d="M12 92H408" stroke="#E4E7EC" strokeWidth="1" />
        <path d="M12 58H408" stroke="#F1F3F7" strokeDasharray="4 4" />
        <path d="M12 24H408" stroke="#F1F3F7" strokeDasharray="4 4" />

        <rect x="26" y="56" width="38" height="36" rx="4" fill="#EEF1F6" />
        <rect x="92" y="42" width="38" height="50" rx="4" fill="#DBEAFE" />
        <rect x="158" y="34" width="38" height="58" rx="4" fill="#BFDBFE" />
        <rect x="224" y="24" width="38" height="68" rx="4" fill="#93C5FD" />
        <rect x="290" y="18" width="38" height="74" rx="4" fill="#1D4ED8" />
        <rect x="356" y="30" width="38" height="62" rx="4" fill="#059669" />

        <path
          d="M45 52C111 40 177 32 243 22C309 16 342 20 375 26"
          stroke="#0F172A"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="45" cy="52" r="3.5" fill="#1D4ED8" />
        <circle cx="177" cy="31" r="3.5" fill="#1D4ED8" />
        <circle cx="309" cy="18" r="3.5" fill="#1D4ED8" />
        <circle cx="375" cy="26" r="4" fill="#059669" stroke="#FFFFFF" strokeWidth="1.5" />
      </svg>
      <div className="cw-row-between" style={{ marginTop: 8, fontSize: '0.72rem', color: 'var(--cw-text-muted)' }}>
        <span>1. Profile</span>
        <span>2. EMI &amp; DTI</span>
        <span>3. Vault Docs</span>
        <span>4. Specialist Decision</span>
      </div>
    </div>
  )
}

function RevealBlock({ id, className = '', style, children }) {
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
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleQuickLogout = async () => {
    await logout()
    toast.success('Signed out safely')
    navigate('/')
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cw-bg)', display: 'flex', flexDirection: 'column' }}>
      {/* Clean Minimal Sticky Navbar */}
      <header className={`cw-landing-header${scrolled ? ' scrolled' : ''}`}>
        <div className="cw-container" style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <Link to="/" aria-label="CreditWise Home">
            <Logo subtitle="Lending Portal" />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="cw-landing-nav-links"
            style={{ display: 'flex', alignItems: 'center', gap: 26, fontSize: '0.875rem', fontWeight: 500 }}
          >
            <a href="#calculators">Calculators</a>
            <a href="#process">How It Works</a>
            <a href="#eligibility">Eligibility</a>
            <a href="#faq">FAQ</a>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {user?.role === 'user' ? (
              <Link to="/dashboard" className="cw-btn cw-btn-primary cw-btn-sm">
                Your Financial Overview <ArrowRight size={14} />
              </Link>
            ) : (
              <>
                <a href="#login-panel" className="cw-btn cw-btn-ghost cw-btn-sm">Sign In</a>
                <Link to="/register" className="cw-btn cw-btn-primary cw-btn-sm">Create Account</Link>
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
            aria-label="Mobile navigation"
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
            <a href="#calculators" onClick={() => setMobileMenuOpen(false)}>EMI &amp; Eligibility Calculators</a>
            <a href="#process" onClick={() => setMobileMenuOpen(false)}>How It Works</a>
            <a href="#eligibility" onClick={() => setMobileMenuOpen(false)}>Eligibility Criteria</a>
            <a href="#faq" onClick={() => setMobileMenuOpen(false)}>Frequently Asked Questions</a>
            <div style={{ display: 'flex', gap: 8, paddingTop: 8, borderTop: '1px solid var(--cw-border-subtle)' }}>
              <Link to="/register" className="cw-btn cw-btn-primary cw-btn-sm" style={{ flex: 1 }} onClick={() => setMobileMenuOpen(false)}>
                Create Account
              </Link>
              <a href="#login-panel" className="cw-btn cw-btn-secondary cw-btn-sm" style={{ flex: 1 }} onClick={() => setMobileMenuOpen(false)}>
                Sign In
              </a>
            </div>
          </nav>
        )}
      </header>

      <main style={{ flex: 1 }}>
        {/* Direct-Login-First Fold (No giant hero banner above login) */}
        <section
          style={{
            padding: '40px 0 48px',
            background: 'var(--cw-bg)',
            borderBottom: '1px solid var(--cw-border)',
          }}
        >
          <div className="cw-container cw-hero-grid cw-enter" style={{ alignItems: 'center' }}>
            {/* Left Section: Brand, Main Headline, Description, Key Benefits & Illustration */}
            <div>
              <span className="cw-badge cw-badge-info" style={{ marginBottom: 14 }}>
                <span className="cw-badge-dot" aria-hidden="true" /> Transparent Consumer Lending
              </span>
              <h1 style={{ fontSize: 'clamp(1.95rem, 3.6vw, 2.7rem)', fontWeight: 800, color: 'var(--cw-heading)', lineHeight: 1.1, letterSpacing: '-0.03em' }}>
                Financing Made Simpler. Decisions Made Smarter.
              </h1>
              <p style={{ marginTop: 14, fontSize: 'var(--cw-text-lg)', color: 'var(--cw-slate)', lineHeight: 1.6, maxWidth: 530 }}>
                Apply for loans, track your applications and manage your financial journey through one secure platform.
              </p>

              <ul style={{ listStyle: 'none', marginTop: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {KEY_BENEFITS.map((benefit) => (
                  <li key={benefit} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: '0.88rem', color: 'var(--cw-secondary)', fontWeight: 500 }}>
                    <CheckCircle2 size={16} style={{ color: 'var(--cw-success-solid)', flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>

              <FinancialArchitectureIllustration />
            </div>

            {/* Right Section: Immediately Visible Login Card */}
            <div id="login-panel" className="cw-card cw-card-lg" style={{ padding: '30px 28px', boxShadow: 'var(--cw-shadow-md)', maxWidth: 460, width: '100%', justifySelf: 'end' }}>
              {user?.role === 'user' ? (
                <div className="cw-stack" style={{ gap: 16 }}>
                  <span className="cw-badge cw-badge-success" style={{ alignSelf: 'flex-start' }}>
                    <span className="cw-badge-dot" aria-hidden="true" /> Active Session
                  </span>
                  <div>
                    <h2 className="cw-login-heading">Welcome Back, {user.name?.split(' ')[0] || 'Borrower'}</h2>
                    <p className="cw-login-desc">You are currently signed in as {user.email}.</p>
                  </div>
                  <div className="cw-stack" style={{ gap: 10, marginTop: 4 }}>
                    <Link to="/dashboard" className="cw-btn cw-btn-primary cw-btn-lg cw-btn-block">
                      Open Your Financial Overview <ArrowRight size={16} />
                    </Link>
                    <Link to="/apply" className="cw-btn cw-btn-secondary cw-btn-block">
                      Apply for a New Loan
                    </Link>
                    <button type="button" className="cw-btn cw-btn-ghost cw-btn-sm cw-btn-block" onClick={handleQuickLogout}>
                      <LogOut size={14} /> Sign Out of Account
                    </button>
                  </div>
                </div>
              ) : (
                <CustomerLoginForm />
              )}
            </div>
          </div>
        </section>

        {/* Below Fold: Interactive EMI & Loan Eligibility Calculators */}
        <RevealBlock id="calculators" className="cw-landing-section" style={{ background: 'var(--cw-surface)' }}>
          <div className="cw-container">
            <LoanCalculators />
          </div>
        </RevealBlock>

        {/* Product Benefits & Security Guarantees */}
        <RevealBlock id="benefits" className="cw-landing-section" style={{ background: 'var(--cw-bg)' }}>
          <div className="cw-container">
            <div style={{ maxWidth: 600, marginBottom: 28 }}>
              <p className="cw-page-eyebrow">Why CreditWise</p>
              <h2 className="cw-page-title">Built for clarity at every step of borrowing</h2>
              <p className="cw-page-sub">Honest calculations, clear documentation requirements, and direct underwriter feedback.</p>
            </div>

            <div className="cw-bento-grid">
              <div className="cw-card cw-bento-featured">
                <div>
                  <span className="cw-badge cw-badge-info" style={{ marginBottom: 14 }}>
                    <ShieldCheck size={12} /> Specialist Review
                  </span>
                  <h3 style={{ fontSize: '1.22rem', fontWeight: 700, lineHeight: 1.28 }}>
                    Human accountability behind every lending decision.
                  </h3>
                  <p style={{ marginTop: 10, color: '#CBD5E1', fontSize: '0.88rem', lineHeight: 1.65 }}>
                    Risk analytics guide our underwriters on affordability without replacing human judgment. Every approval, decline, or follow-up carries a written explanation.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', paddingTop: 14, borderTop: '1px solid rgba(255,255,255,0.1)', fontSize: '0.78rem', color: '#94A3B8' }}>
                  <span>&bull; 1–3 business day review</span>
                  <span>&bull; Direct info-request replies</span>
                </div>
              </div>

              <div className="cw-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
                <div>
                  <div className="cw-kpi-icon cw-kpi-icon-blue" style={{ marginBottom: 12 }}>
                    <Calculator size={17} />
                  </div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Server-Verified DTI</h3>
                  <p className="cw-page-sub" style={{ marginTop: 6 }}>
                    Preview your Debt-to-Income load live as you complete your application, then rely on server-verified numbers at submission.
                  </p>
                </div>
                <a href="#calculators" className="cw-mono" style={{ fontSize: '0.76rem', color: 'var(--cw-primary)', fontWeight: 600 }}>
                  Try calculators &rarr;
                </a>
              </div>

              <div className="cw-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
                <div>
                  <div className="cw-kpi-icon cw-kpi-icon-success" style={{ marginBottom: 12 }}>
                    <Lock size={17} />
                  </div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Protected Document Vault</h3>
                  <p className="cw-page-sub" style={{ marginTop: 6 }}>
                    PDF, PNG, and JPG files are checked at upload and accessible strictly to your account and assigned reviewers.
                  </p>
                </div>
                <span className="cw-mono" style={{ fontSize: '0.76rem', color: 'var(--cw-success)', fontWeight: 600 }}>
                  Up to 5 MB per document
                </span>
              </div>
            </div>
          </div>
        </RevealBlock>

        {/* How It Works: 4-Step Process */}
        <RevealBlock id="process" className="cw-landing-section" style={{ background: 'var(--cw-surface)' }}>
          <div className="cw-container">
            <div className="cw-row-between" style={{ marginBottom: 28, alignItems: 'flex-end' }}>
              <div style={{ maxWidth: 580 }}>
                <p className="cw-page-eyebrow">Loan Process</p>
                <h2 className="cw-page-title">Four straightforward steps from quote to decision</h2>
                <p className="cw-page-sub">Follow every milestone directly from your customer account.</p>
              </div>
              <Link to={user ? '/apply' : '/register'} className="cw-btn cw-btn-primary cw-btn-sm">
                Start Application <ArrowRight size={14} />
              </Link>
            </div>

            <div className="cw-journey-rail">
              {PROCESS_STEPS.map((item, idx) => (
                <div key={item.step} className="cw-journey-step">
                  <div className="cw-journey-connector">
                    <span className="cw-mono cw-badge cw-badge-info">STEP {item.step}</span>
                    {idx < PROCESS_STEPS.length - 1 && <span className="cw-journey-line" aria-hidden="true" />}
                  </div>
                  <h3 style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--cw-heading)' }}>{item.title}</h3>
                  <p className="cw-page-sub" style={{ marginTop: 0 }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </RevealBlock>

        {/* Eligibility & Trust + FAQ */}
        <RevealBlock id="eligibility" className="cw-landing-section" style={{ background: 'var(--cw-bg)' }}>
          <div className="cw-container">
            <div className="cw-grid-2" style={{ alignItems: 'start' }}>
              <div className="cw-card">
                <p className="cw-page-eyebrow">Eligibility Criteria</p>
                <h2 className="cw-card-title" style={{ fontSize: '1.16rem' }}>What you need before applying</h2>
                <p className="cw-page-sub" style={{ marginBottom: 16 }}>
                  Standard borrower requirements checked clearly during submission.
                </p>
                <div className="cw-kv-grid" style={{ gridTemplateColumns: '1fr' }}>
                  {ELIGIBILITY_ITEMS.map((item) => (
                    <div key={item.label} className="cw-kv-item" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.86rem', color: 'var(--cw-secondary)', fontWeight: 500 }}>{item.label}</span>
                      <strong className="cw-tabular" style={{ fontSize: '0.86rem', color: 'var(--cw-heading)' }}>{item.value}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div id="faq" className="cw-card cw-stack" style={{ gap: 12 }}>
                <div className="cw-row-between">
                  <div>
                    <p className="cw-page-eyebrow">Common Questions</p>
                    <h2 className="cw-card-title" style={{ fontSize: '1.16rem' }}>Frequently Asked Questions</h2>
                  </div>
                  <HelpCircle size={18} style={{ color: 'var(--cw-primary)' }} aria-hidden="true" />
                </div>
                {LANDING_FAQS.map((faq, idx) => {
                  const isOpen = openFaq === idx
                  return (
                    <div key={faq.q} className="cw-faq-item">
                      <button
                        type="button"
                        className="cw-faq-trigger"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      >
                        <span>{faq.q}</span>
                        <ChevronDown
                          size={16}
                          style={{
                            color: 'var(--cw-text-muted)',
                            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition: 'transform 0.16s ease',
                            flexShrink: 0,
                          }}
                        />
                      </button>
                      {isOpen && <div className="cw-faq-body">{faq.a}</div>}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </RevealBlock>
      </main>

      <footer style={{ background: 'var(--cw-surface)', padding: '40px 0', borderTop: '1px solid var(--cw-border)' }}>
        <div className="cw-container">
          <div className="cw-row-between" style={{ alignItems: 'flex-start', gap: 28 }}>
            <div style={{ maxWidth: 320 }}>
              <Logo subtitle="Lending Portal" />
              <p className="cw-field-hint" style={{ marginTop: 10, lineHeight: 1.6 }}>
                Apply for loans, verify affordability and track underwriting updates through one secure borrower portal.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap', fontSize: '0.84rem', color: 'var(--cw-secondary)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <strong style={{ color: 'var(--cw-heading)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Account</strong>
                <a href="#login-panel">Sign In</a>
                <Link to="/register">Create Account</Link>
                <Link to="/forgot-password">Reset Password</Link>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <strong style={{ color: 'var(--cw-heading)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Resources</strong>
                <a href="#calculators">EMI &amp; Eligibility Tools</a>
                <a href="#process">Loan Process</a>
                <a href="#eligibility">Eligibility Rules</a>
                <a href="#faq">FAQ</a>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <strong style={{ color: 'var(--cw-heading)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Trust</strong>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><FileCheck2 size={13} /> Verified Document Vault</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Scale size={13} /> Human Decision Review</span>
              </div>
            </div>
          </div>
          <div style={{ marginTop: 28, paddingTop: 18, borderTop: '1px solid var(--cw-border)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, fontSize: '0.78rem', color: 'var(--cw-text-muted)' }}>
            <span>CreditWise Lending Platform</span>
            <span>Secure Customer Portal</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
