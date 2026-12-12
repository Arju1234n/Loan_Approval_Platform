import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, Calculator, CheckCircle2, ChevronDown, Clock,
  FileText, Menu, ShieldCheck, UploadCloud, X,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import Logo from '../components/Logo'
import LoanCalculators from '../components/LoanCalculators'

const KEY_FEATURES = [
  {
    icon: FileText,
    title: 'Simple Application',
    desc: 'Complete your loan request online with clear, step-by-step guidance.',
  },
  {
    icon: Calculator,
    title: 'EMI Calculator',
    desc: 'Estimate monthly payments and compare loan tenures before you apply.',
  },
  {
    icon: UploadCloud,
    title: 'Document Upload',
    desc: 'Submit your income proof and ID documents securely in one place.',
  },
  {
    icon: Clock,
    title: 'Status Tracking',
    desc: 'Follow your loan review progress and receive updates anytime.',
  },
]

const HOW_IT_WORKS_STEPS = [
  {
    step: '1',
    title: 'Estimate Your EMI',
    desc: 'Pick a loan amount and repayment period that fits your monthly budget.',
  },
  {
    step: '2',
    title: 'Apply Online',
    desc: 'Fill out the application form and upload your supporting documents.',
  },
  {
    step: '3',
    title: 'Track Your Approval',
    desc: 'View real-time updates and receive your decision notification in your account.',
  },
]

const FAQS = [
  {
    q: 'How long does loan approval take?',
    a: 'Most complete applications are reviewed within 1 to 3 business days. Updates appear automatically in your dashboard.',
  },
  {
    q: 'What documents do I need to apply?',
    a: 'Typically a valid ID, proof of monthly income, and recent bank statements in PDF, PNG, or JPG format.',
  },
  {
    q: 'Can I estimate my EMI before creating an application?',
    a: 'Yes. Use the EMI calculator below to preview monthly payments before you sign up or apply.',
  },
  {
    q: 'How do I check my application status?',
    a: 'Sign in to your CreditWise account at any time to view live progress and notifications.',
  },
]

function SimpleBankingVisual() {
  return (
    <div className="cw-bank-visual-card" aria-hidden="true">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 16, borderBottom: '1px solid var(--cw-border)' }}>
        <div>
          <p style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--cw-text-muted)' }}>Sample Loan Summary</p>
          <p style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--cw-heading)', marginTop: 2 }}>Personal Loan Account</p>
        </div>
        <span className="cw-badge cw-badge-success">
          <span className="cw-badge-dot" />
          Approved
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 18 }}>
        <div style={{ padding: 14, borderRadius: 10, background: 'var(--cw-surface-muted)', border: '1px solid var(--cw-border)' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--cw-text-muted)', display: 'block' }}>Loan Amount</span>
          <strong className="cw-tabular" style={{ fontSize: '1.25rem', color: 'var(--cw-heading)' }}>₹5,00,000</strong>
        </div>
        <div style={{ padding: 14, borderRadius: 10, background: 'var(--cw-primary-soft)', border: '1px solid var(--cw-blue-border)' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--cw-primary)', display: 'block' }}>Monthly EMI</span>
          <strong className="cw-tabular" style={{ fontSize: '1.25rem', color: 'var(--cw-primary)' }}>₹16,251</strong>
        </div>
      </div>

      {/* Simple friendly visual chart illustration */}
      <div style={{ marginTop: 20, padding: 16, borderRadius: 12, background: 'var(--cw-surface-muted)', border: '1px solid var(--cw-border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: 'var(--cw-text-muted)', marginBottom: 12 }}>
          <span>Application Progress</span>
          <span style={{ fontWeight: 600, color: 'var(--cw-heading)' }}>3 of 3 Steps Complete</span>
        </div>

        <svg viewBox="0 0 360 72" width="100%" height="auto" fill="none" role="presentation">
          <rect x="0" y="34" width="360" height="8" rx="4" fill="#E5E7EB" />
          <rect x="0" y="34" width="360" height="8" rx="4" fill="#2563EB" />
          <circle cx="24" cy="38" r="10" fill="#2563EB" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="180" cy="38" r="10" fill="#2563EB" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="336" cy="38" r="10" fill="#059669" stroke="#FFFFFF" strokeWidth="3" />

          <text x="8" y="64" fill="#4B5563" fontSize="11" fontFamily="Inter, sans-serif">Applied</text>
          <text x="150" y="64" fill="#4B5563" fontSize="11" fontFamily="Inter, sans-serif">Verified</text>
          <text x="300" y="64" fill="#111827" fontSize="11" fontWeight="600" fontFamily="Inter, sans-serif">Approved</text>
        </svg>
      </div>

      <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', color: 'var(--cw-text-secondary)' }}>
        <CheckCircle2 size={15} style={{ color: 'var(--cw-success-solid)', flexShrink: 0 }} />
        <span>Clear monthly schedule with transparent interest rates</span>
      </div>
    </div>
  )
}

export default function LandingPage() {
  const { user } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)

  const isCustomer = Boolean(user && user.role === 'user')

  return (
    <div id="top" className="cw-site-wrap">
      {/* Simple Clean Banking Navbar */}
      <header className="cw-bank-nav">
        <div className="cw-container cw-bank-nav-inner">
          <Link to="/" aria-label="CreditWise Home" onClick={() => setMobileMenuOpen(false)}>
            <Logo markColor="blue" />
          </Link>

          <nav className="cw-bank-nav-links" aria-label="Main navigation">
            <a href="#top">Home</a>
            <a href="#features">Features</a>
            <a href="#emi-calculator">EMI Calculator</a>
            <a href="#about">About</a>
          </nav>

          <div className="cw-bank-nav-actions">
            {isCustomer ? (
              <Link to="/dashboard" className="cw-btn cw-btn-primary cw-btn-sm">
                Dashboard <ArrowRight size={14} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="cw-btn cw-btn-ghost cw-btn-sm">Login</Link>
                <Link to="/register" className="cw-btn cw-btn-primary cw-btn-sm">Get Started</Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="cw-btn cw-btn-ghost cw-btn-sm cw-bank-menu-btn"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="cw-bank-mobile-drawer">
            <a href="#top" onClick={() => setMobileMenuOpen(false)}>Home</a>
            <a href="#features" onClick={() => setMobileMenuOpen(false)}>Features</a>
            <a href="#emi-calculator" onClick={() => setMobileMenuOpen(false)}>EMI Calculator</a>
            <a href="#about" onClick={() => setMobileMenuOpen(false)}>About</a>
            <div style={{ display: 'flex', gap: 10, paddingTop: 10, borderTop: '1px solid var(--cw-border)' }}>
              {isCustomer ? (
                <Link to="/dashboard" className="cw-btn cw-btn-primary cw-btn-block" onClick={() => setMobileMenuOpen(false)}>
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" className="cw-btn cw-btn-secondary" style={{ flex: 1 }} onClick={() => setMobileMenuOpen(false)}>
                    Login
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
        {/* 1. Simple Hero Section */}
        <section className="cw-bank-hero">
          <div className="cw-container cw-bank-hero-grid">
            <div>
              <h1 className="cw-bank-hero-title">
                Smart Loans. Clear Decisions.
              </h1>
              <p className="cw-bank-hero-sub">
                Manage your loan applications, estimate EMIs and track approval status with confidence.
              </p>

              <div className="cw-bank-hero-actions">
                <Link to={isCustomer ? '/dashboard' : '/register'} className="cw-btn cw-btn-primary cw-btn-lg">
                  Get Started <ArrowRight size={16} />
                </Link>
                <a href="#emi-calculator" className="cw-btn cw-btn-secondary cw-btn-lg">
                  Calculate EMI
                </a>
              </div>
            </div>

            <SimpleBankingVisual />
          </div>
        </section>

        {/* 2. Key Platform Features (4 Clean Cards) */}
        <section id="features" className="cw-bank-section-muted">
          <div className="cw-container">
            <div className="cw-bank-section-head">
              <h2 className="cw-bank-section-title">Designed for everyday banking clarity</h2>
              <p className="cw-bank-section-sub">
                Everything you need to apply for a loan and manage your payments in one simple place.
              </p>
            </div>

            <div className="cw-bank-features-grid">
              {KEY_FEATURES.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="cw-bank-feature-card">
                  <span className="cw-kpi-icon cw-kpi-icon-blue">
                    <Icon size={18} />
                  </span>
                  <h3 style={{ fontFamily: 'var(--cw-font-display)', fontSize: '1.05rem', fontWeight: 700, color: 'var(--cw-heading)' }}>
                    {title}
                  </h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--cw-text-secondary)', lineHeight: 1.55 }}>
                    {desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Simple EMI Calculator */}
        <section id="emi-calculator" className="cw-bank-section">
          <div className="cw-container">
            <div className="cw-bank-section-head">
              <h2 className="cw-bank-section-title">Estimate your monthly payments</h2>
              <p className="cw-bank-section-sub">
                Use the calculator to see your expected EMI and plan ahead before submitting a request.
              </p>
            </div>

            <LoanCalculators />
          </div>
        </section>

        {/* 4. How It Works (3 Steps) */}
        <section id="about" className="cw-bank-section-muted">
          <div className="cw-container">
            <div className="cw-bank-section-head">
              <h2 className="cw-bank-section-title">How it works</h2>
              <p className="cw-bank-section-sub">
                Three straightforward steps from estimating payments to tracking your approval.
              </p>
            </div>

            <div className="cw-bank-steps-grid">
              {HOW_IT_WORKS_STEPS.map((item) => (
                <div key={item.step} className="cw-bank-step-card">
                  <span className="cw-bank-step-num">{item.step}</span>
                  <h3 style={{ fontFamily: 'var(--cw-font-display)', fontSize: '1.05rem', fontWeight: 700, color: 'var(--cw-heading)' }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: '0.89rem', color: 'var(--cw-text-secondary)', lineHeight: 1.6 }}>
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Short FAQ Section */}
        <section id="faq" className="cw-bank-section">
          <div className="cw-container">
            <div className="cw-bank-section-head">
              <h2 className="cw-bank-section-title">Frequently asked questions</h2>
              <p className="cw-bank-section-sub">
                Quick answers to common questions about applying with CreditWise.
              </p>
            </div>

            <div className="cw-bank-faq-wrap">
              {FAQS.map((item, idx) => {
                const open = openFaq === idx
                return (
                  <div key={item.q} className="cw-faq-item">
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
                          transition: 'transform 0.16s ease',
                        }}
                      />
                    </button>
                    {open && <p className="cw-faq-body">{item.a}</p>}
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      </main>

      {/* 6. Clean Light Footer */}
      <footer className="cw-bank-footer">
        <div className="cw-container">
          <div className="cw-bank-footer-inner">
            <Logo markColor="blue" />
            <div className="cw-bank-footer-links">
              <a href="#top">Home</a>
              <a href="#features">Features</a>
              <a href="#emi-calculator">EMI Calculator</a>
              <a href="#about">About</a>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </div>
          </div>

          <div className="cw-bank-footer-bottom">
            <span>&copy; {new Date().getFullYear()} CreditWise. All rights reserved.</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <ShieldCheck size={14} style={{ color: 'var(--cw-success-solid)' }} /> Simple, transparent digital banking
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}
