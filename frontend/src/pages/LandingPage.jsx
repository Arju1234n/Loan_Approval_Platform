import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  CheckCircle2, ArrowRight, Menu, X, ChevronDown,
  FileCheck2, Activity, Layers, LogOut, Calculator, Lock,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import { useScrollReveal } from '../hooks/useScrollReveal'
import Logo from '../components/Logo'
import CustomerLoginForm from '../components/CustomerLoginForm'
import LoanCalculators from '../components/LoanCalculators'

const THREE_BENEFITS = [
  'Simple loan application.',
  'Transparent application tracking.',
  'Secure document management.',
]

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Complete Your Application',
    desc: 'Enter income, existing obligations and requested loan details across four guided steps with live EMI visibility.',
  },
  {
    step: '02',
    title: 'Verify Your Documents',
    desc: 'Upload PDF, PNG or JPG income proofs and collateral records through your private account vault.',
  },
  {
    step: '03',
    title: 'Track Underwriting & Decision',
    desc: 'Follow each milestone in real time and receive written underwriting outcomes within 1–3 business days.',
  },
]

const LANDING_FAQS = [
  {
    q: 'How long does underwriting review take?',
    a: 'Most submitted applications are reviewed within 1 to 3 business days. Notifications update inside your account and by email at every step.',
  },
  {
    q: 'Can I preview my monthly EMI and eligibility before applying?',
    a: 'Yes. Use the EMI and Affordability Calculator below to estimate monthly installments and Debt-to-Income load prior to creating an application.',
  },
  {
    q: 'What document formats are supported?',
    a: 'You may upload PDF, PNG or JPG verification files up to 5 MB each. Access is scoped strictly to your borrower account and assigned reviewers.',
  },
  {
    q: 'Are lending decisions automated?',
    a: 'No. Credit risk checks provide affordability signals to licensed specialists, who review your complete file and record a written decision.',
  },
]

function RepaymentCurveVisual() {
  return (
    <div
      className="cw-landing-visual-desktop"
      aria-hidden="true"
      style={{
        marginTop: 22,
        padding: '16px 18px',
        borderRadius: 10,
        background: 'var(--cw-surface)',
        border: '1px solid var(--cw-border)',
        boxShadow: 'var(--cw-shadow-xs)',
      }}
    >
      <div className="cw-row-between" style={{ marginBottom: 10 }}>
        <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--cw-heading)', letterSpacing: '0.03em' }}>
          Principal Balance &amp; DTI Guideline
        </span>
        <span className="cw-mono" style={{ fontSize: '0.72rem', color: 'var(--cw-success)', fontWeight: 600 }}>
          DTI Target ≤ 35%
        </span>
      </div>
      <svg viewBox="0 0 420 96" width="100%" height="auto" fill="none" role="presentation">
        <path d="M16 80H404" stroke="#E4E7EC" strokeWidth="1" />
        <path d="M16 48H404" stroke="#F1F3F7" strokeDasharray="4 4" />
        <path d="M16 18H404" stroke="#F1F3F7" strokeDasharray="4 4" />
        {/* Amortization balance curve */}
        <path
          d="M20 20C108 26 196 40 284 58C336 69 374 75 400 79"
          stroke="#1D4ED8"
          strokeWidth="2.25"
          strokeLinecap="round"
        />
        {/* Affordability coverage bars */}
        <rect x="26" y="56" width="32" height="24" rx="3" fill="#EFF6FF" stroke="#BFDBFE" />
        <rect x="96" y="48" width="32" height="32" rx="3" fill="#EFF6FF" stroke="#BFDBFE" />
        <rect x="166" y="40" width="32" height="40" rx="3" fill="#EFF6FF" stroke="#BFDBFE" />
        <rect x="236" y="34" width="32" height="46" rx="3" fill="#DBEAFE" stroke="#93C5FD" />
        <rect x="306" y="28" width="32" height="52" rx="3" fill="#ECFDF5" stroke="#A7F3D0" />
        <circle cx="20" cy="20" r="3.5" fill="#0F172A" />
        <circle cx="210" cy="43" r="3.5" fill="#1D4ED8" />
        <circle cx="400" cy="79" r="3.5" fill="#059669" />
      </svg>
    </div>
  )
}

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
        <div className="cw-container" style={{ height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <Link to="/" aria-label="CreditWise Home">
            <Logo subtitle="Digital Lending" />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="cw-landing-nav-links"
            style={{ display: 'flex', alignItems: 'center', gap: 26, fontSize: '0.875rem', fontWeight: 500 }}
          >
            <a href="#how-it-works">How It Works</a>
            <a href="#calculator">EMI Calculator</a>
            <a href="#tracking">Tracking</a>
            <a href="#faq">FAQ</a>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {user?.role === 'user' ? (
              <Link to="/dashboard" className="cw-btn cw-btn-primary cw-btn-sm">
                Your Financial Overview <ArrowRight size={14} />
              </Link>
            ) : (
              <Link to="/register" className="cw-btn cw-btn-secondary cw-btn-sm">
                Create an Account
              </Link>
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
              padding: '12px 16px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              fontSize: '0.9rem',
              fontWeight: 500,
              color: 'var(--cw-secondary)',
            }}
          >
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>How CreditWise Works</a>
            <a href="#calculator" onClick={() => setMobileMenuOpen(false)}>EMI &amp; Affordability Calculator</a>
            <a href="#tracking" onClick={() => setMobileMenuOpen(false)}>Tracking &amp; Documents</a>
            <a href="#faq" onClick={() => setMobileMenuOpen(false)}>Frequently Asked Questions</a>
          </nav>
        )}
      </header>

      <main style={{ flex: 1 }}>
        {/* First Screen — Above the Fold Split: Brand Left, Direct Login Right */}
        <section className="cw-landing-fold">
          <div className="cw-container cw-hero-grid cw-enter" style={{ alignItems: 'center' }}>
            {/* Left Side — Brand Experience */}
            <div>
              <h1 style={{ fontSize: 'clamp(1.95rem, 3.3vw, 2.55rem)', fontWeight: 800, color: 'var(--cw-heading)', lineHeight: 1.1, letterSpacing: '-0.03em' }}>
                A Smarter Way to Move Forward.
              </h1>
              <p style={{ marginTop: 14, fontSize: 'var(--cw-text-base)', color: 'var(--cw-slate)', lineHeight: 1.62, maxWidth: 500 }}>
                CreditWise is a clear, structured lending platform where borrowers estimate payments, submit applications online, manage verification documents and follow specialist review from start to finish.
              </p>

              <ul style={{ listStyle: 'none', marginTop: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {THREE_BENEFITS.map((benefit) => (
                  <li key={benefit} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.9rem', color: 'var(--cw-heading)', fontWeight: 500 }}>
                    <CheckCircle2 size={16} style={{ color: 'var(--cw-success-solid)', flexShrink: 0 }} aria-hidden="true" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>

              <RepaymentCurveVisual />
            </div>

            {/* Right Side — Direct Login Panel */}
            <div id="login-panel" className="cw-card cw-landing-login-card">
              {user?.role === 'user' ? (
                <div className="cw-stack" style={{ gap: 16 }}>
                  <span className="cw-badge cw-badge-success" style={{ alignSelf: 'flex-start' }}>
                    <span className="cw-badge-dot" aria-hidden="true" /> Signed In
                  </span>
                  <div>
                    <h2 className="cw-login-heading">Welcome Back, {user.name?.split(' ')[0] || 'Applicant'}</h2>
                    <p className="cw-login-desc">Active session for {user.email}.</p>
                  </div>
                  <div className="cw-stack" style={{ gap: 10 }}>
                    <Link to="/dashboard" className="cw-btn cw-btn-primary cw-btn-lg cw-btn-block">
                      Open Your Financial Overview <ArrowRight size={16} />
                    </Link>
                    <Link to="/apply" className="cw-btn cw-btn-secondary cw-btn-block">
                      Apply for a Loan
                    </Link>
                    <button type="button" className="cw-btn cw-btn-ghost cw-btn-sm cw-btn-block" onClick={handleQuickLogout}>
                      <LogOut size={14} /> Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <CustomerLoginForm />
              )}
            </div>
          </div>
        </section>

        {/* Below-the-Fold 1: How CreditWise Works — Three Clear Steps */}
        <RevealSection id="how-it-works" className="cw-landing-section" style={{ background: 'var(--cw-surface)' }}>
          <div className="cw-container">
            <div style={{ maxWidth: 580, marginBottom: 26 }}>
              <p className="cw-page-eyebrow">How CreditWise Works</p>
              <h2 className="cw-page-title">Three straightforward steps from application to decision</h2>
            </div>

            <div className="cw-grid-3">
              {HOW_IT_WORKS_STEPS.map((item) => (
                <div key={item.step} className="cw-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <span className="cw-mono cw-badge cw-badge-info" style={{ alignSelf: 'flex-start' }}>
                    STEP {item.step}
                  </span>
                  <h3 style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--cw-heading)' }}>{item.title}</h3>
                  <p className="cw-page-sub" style={{ marginTop: 0 }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </RevealSection>

        {/* Below-the-Fold 2, 4, 5: Loan Application Features, Tracking & Secure Document Management */}
        <RevealSection id="tracking" className="cw-landing-section" style={{ background: 'var(--cw-bg)' }}>
          <div className="cw-container">
            <div style={{ maxWidth: 580, marginBottom: 26 }}>
              <p className="cw-page-eyebrow">Platform Capabilities</p>
              <h2 className="cw-page-title">Everything required to apply and manage your loan</h2>
            </div>

            <div className="cw-grid-3">
              <div className="cw-card">
                <div className="cw-kpi-icon cw-kpi-icon-blue" style={{ marginBottom: 12 }}>
                  <Layers size={17} />
                </div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Loan Application Features</h3>
                <p className="cw-page-sub" style={{ marginTop: 8 }}>
                  Guided four-step intake with real-time Debt-to-Income checks, inline field validation and a full review summary before submission.
                </p>
              </div>

              <div className="cw-card">
                <div className="cw-kpi-icon cw-kpi-icon-success" style={{ marginBottom: 12 }}>
                  <Activity size={17} />
                </div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Application Tracking</h3>
                <p className="cw-page-sub" style={{ marginTop: 8 }}>
                  Monitor every review milestone in real time, read underwriter feedback directly on your file and reply immediately if details are requested.
                </p>
              </div>

              <div className="cw-card">
                <div className="cw-kpi-icon cw-kpi-icon-navy" style={{ marginBottom: 12 }}>
                  <Lock size={17} />
                </div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Secure Document Management</h3>
                <p className="cw-page-sub" style={{ marginTop: 8 }}>
                  Submit PDF, PNG and JPG verification files up to 5 MB with signature validation and strict borrower-to-underwriter access control.
                </p>
              </div>
            </div>
          </div>
        </RevealSection>

        {/* Below-the-Fold 3: EMI and Affordability Calculator */}
        <RevealSection id="calculator" className="cw-landing-section" style={{ background: 'var(--cw-surface)' }}>
          <div className="cw-container">
            <LoanCalculators compactHeader />
          </div>
        </RevealSection>

        {/* Below-the-Fold 6: Frequently Asked Questions */}
        <RevealSection id="faq" className="cw-landing-section" style={{ background: 'var(--cw-bg)', borderBottom: 'none' }}>
          <div className="cw-container" style={{ maxWidth: 880 }}>
            <div style={{ marginBottom: 22 }}>
              <p className="cw-page-eyebrow">Support</p>
              <h2 className="cw-page-title">Frequently Asked Questions</h2>
            </div>

            <div className="cw-stack" style={{ gap: 10 }}>
              {LANDING_FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx
                return (
                  <div key={faq.q} className="cw-faq-item" style={{ background: 'var(--cw-surface)' }}>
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
        </RevealSection>
      </main>

      {/* Below-the-Fold 7: Professional Footer */}
      <footer style={{ background: 'var(--cw-surface)', padding: '38px 0', borderTop: '1px solid var(--cw-border)' }}>
        <div className="cw-container">
          <div className="cw-row-between" style={{ alignItems: 'flex-start', gap: 28 }}>
            <div style={{ maxWidth: 320 }}>
              <Logo subtitle="Digital Lending" />
              <p className="cw-field-hint" style={{ marginTop: 10, lineHeight: 1.6 }}>
                Clear consumer lending with online applications, document verification and specialist review.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap', fontSize: '0.84rem', color: 'var(--cw-secondary)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <strong style={{ color: 'var(--cw-heading)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Account</strong>
                <a href="#login-panel">Sign In</a>
                <Link to="/register">Create an Account</Link>
                <Link to="/forgot-password">Forgot Password</Link>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <strong style={{ color: 'var(--cw-heading)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Product</strong>
                <a href="#how-it-works">How CreditWise Works</a>
                <a href="#calculator">EMI &amp; Affordability Calculator</a>
                <a href="#tracking">Tracking &amp; Documents</a>
                <a href="#faq">FAQ</a>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <strong style={{ color: 'var(--cw-heading)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Standards</strong>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Calculator size={13} /> Server-Verified DTI</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><FileCheck2 size={13} /> Verified File Uploads</span>
              </div>
            </div>
          </div>
          <div style={{ marginTop: 28, paddingTop: 18, borderTop: '1px solid var(--cw-border)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, fontSize: '0.78rem', color: 'var(--cw-text-muted)' }}>
            <span>&copy; {new Date().getFullYear()} CreditWise. All rights reserved.</span>
            <span>Customer Lending Portal</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
