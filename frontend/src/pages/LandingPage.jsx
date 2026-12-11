import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  CheckCircle2, ArrowRight, Menu, X, ChevronDown,
  FileCheck2, ShieldCheck, Lock, LogOut, Calculator, Check, Clock,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import { useScrollReveal } from '../hooks/useScrollReveal'
import Logo from '../components/Logo'
import CustomerLoginForm from '../components/CustomerLoginForm'
import LoanCalculators from '../components/LoanCalculators'

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Submit Your Request',
    desc: 'Share income, employment and loan terms across four short sections.',
  },
  {
    step: '02',
    title: 'Upload Verification Files',
    desc: 'Attach salary proofs or collateral documents privately in your account.',
  },
  {
    step: '03',
    title: 'Receive a Written Decision',
    desc: 'Follow specialist review milestones live and view written feedback.',
  },
]

const LANDING_FAQS = [
  {
    q: 'How long does underwriting review take?',
    a: 'Most complete applications are reviewed within 1 to 3 business days. Email and portal alerts update as your file progresses.',
  },
  {
    q: 'Can I estimate monthly payments before applying?',
    a: 'Yes. Use the EMI calculator on this page to compare loan amounts, terms and interest scenarios prior to creating an application.',
  },
  {
    q: 'Which document formats are accepted?',
    a: 'You may upload PDF, PNG or JPG files up to 5 MB each. Access is limited to your borrower account and assigned underwriting specialists.',
  },
  {
    q: 'Who reviews my application?',
    a: 'Every application is reviewed and confirmed by a human specialist who provides clear written notes with your decision.',
  },
]

function ClearPathwayIllustration() {
  return (
    <div
      className="cw-landing-visual-desktop"
      aria-hidden="true"
      style={{ marginTop: 26, maxWidth: 460 }}
    >
      <svg viewBox="0 0 460 118" width="100%" height="auto" fill="none" role="presentation">
        <rect x="0.5" y="0.5" width="459" height="117" rx="10" fill="#FFFFFF" stroke="#E4E7EC" />
        {/* Architectural stepped pathway representing calm progression */}
        <path d="M28 86H432" stroke="#E4E7EC" strokeWidth="1" />
        <rect x="34" y="64" width="68" height="22" rx="4" fill="#EEF2F7" />
        <rect x="122" y="50" width="68" height="36" rx="4" fill="#DBEAFE" />
        <rect x="210" y="36" width="68" height="50" rx="4" fill="#93C5FD" />
        <rect x="298" y="24" width="68" height="62" rx="4" fill="#1D4ED8" />
        <rect x="386" y="18" width="40" height="68" rx="4" fill="#0F172A" />

        {/* Smooth connecting arc across milestones */}
        <path
          d="M68 58C136 44 202 34 268 26C328 19 376 16 406 14"
          stroke="#059669"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="68" cy="58" r="3.5" fill="#1D4ED8" />
        <circle cx="156" cy="42" r="3.5" fill="#1D4ED8" />
        <circle cx="244" cy="29" r="3.5" fill="#1D4ED8" />
        <circle cx="332" cy="20" r="3.5" fill="#059669" />
        <circle cx="406" cy="14" r="4" fill="#059669" stroke="#FFFFFF" strokeWidth="1.5" />

        <text x="34" y="103" fill="#64748B" fontSize="10" fontFamily="Inter, sans-serif">Apply Online</text>
        <text x="198" y="103" fill="#64748B" fontSize="10" fontFamily="Inter, sans-serif">Specialist Review</text>
        <text x="358" y="103" fill="#0F172A" fontSize="10" fontWeight="600" fontFamily="Inter, sans-serif">Move Forward</text>
      </svg>
    </div>
  )
}

function GuidedFlowPreviewVisual() {
  const items = [
    { step: '01', title: 'Personal & Residence Details', state: 'done' },
    { step: '02', title: 'Employment & Monthly Income', state: 'done' },
    { step: '03', title: 'Existing Obligations & Savings', state: 'active' },
    { step: '04', title: 'Loan Terms & Pre-Submit Review', state: 'next' },
  ]
  return (
    <div className="cw-feature-stage" aria-hidden="true">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {items.map((row) => (
          <div
            key={row.step}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '11px 14px',
              borderRadius: 8,
              background: row.state === 'active' ? '#EFF6FF' : '#FFFFFF',
              border: '1px solid',
              borderColor: row.state === 'active' ? '#BFDBFE' : '#E4E7EC',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: row.state === 'done' ? '#059669' : (row.state === 'active' ? '#1D4ED8' : '#EEF1F6'),
                  color: row.state === 'next' ? '#475569' : '#FFFFFF',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                {row.state === 'done' ? <Check size={12} /> : row.step}
              </span>
              <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#0F172A' }}>{row.title}</span>
            </div>
            <span className="cw-mono" style={{ fontSize: '0.7rem', color: row.state === 'done' ? '#047857' : '#64748B' }}>
              {row.state === 'done' ? 'Verified' : (row.state === 'active' ? 'In Progress' : 'Next')}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function TrackingMilestoneVisual() {
  const milestones = [
    { title: 'Application Submitted', detail: 'File logged for specialist assignment', state: 'done' },
    { title: 'Document Verification', detail: 'Income & collateral records checked', state: 'done' },
    { title: 'Specialist Decision', detail: 'Written outcome & terms published', state: 'active' },
  ]
  return (
    <div className="cw-feature-stage" aria-hidden="true">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {milestones.map((m, idx) => (
          <div key={m.title} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <span
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  background: m.state === 'done' ? '#ECFDF5' : '#EFF6FF',
                  border: `1.5px solid ${m.state === 'done' ? '#059669' : '#1D4ED8'}`,
                  color: m.state === 'done' ? '#047857' : '#1D4ED8',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                {m.state === 'done' ? <CheckCircle2 size={14} /> : <Clock size={14} />}
              </span>
              {idx < milestones.length - 1 && <span style={{ width: 1.5, height: 18, background: '#CBD5E1' }} />}
            </div>
            <div style={{ paddingTop: 2 }}>
              <p style={{ fontSize: '0.86rem', fontWeight: 700, color: '#0F172A' }}>{m.title}</p>
              <p style={{ fontSize: '0.78rem', color: '#64748B', marginTop: 2 }}>{m.detail}</p>
            </div>
          </div>
        ))}
      </div>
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
    <div style={{ minHeight: '100vh', background: '#FAF9F6', display: 'flex', flexDirection: 'column' }}>
      {/* Clean Minimal Navigation */}
      <header className={`cw-landing-header${scrolled ? ' scrolled' : ''}`}>
        <div className="cw-container" style={{ height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <Link to="/" aria-label="CreditWise Home">
            <Logo subtitle="Lending Platform" />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="cw-landing-nav-links"
            style={{ display: 'flex', alignItems: 'center', gap: 26, fontSize: '0.875rem', fontWeight: 500 }}
          >
            <a href="#how-it-works">How It Works</a>
            <a href="#features">Features</a>
            <a href="#calculator">EMI Calculator</a>
            <a href="#trust">Trust &amp; Security</a>
            <a href="#faq">FAQ</a>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {user?.role === 'user' ? (
              <Link to="/dashboard" className="cw-btn cw-btn-primary cw-btn-sm">
                Open Dashboard <ArrowRight size={14} />
              </Link>
            ) : (
              <Link to="/register" className="cw-btn cw-btn-secondary cw-btn-sm">
                Create Account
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
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>How It Works</a>
            <a href="#features" onClick={() => setMobileMenuOpen(false)}>Product Features</a>
            <a href="#calculator" onClick={() => setMobileMenuOpen(false)}>EMI Calculator</a>
            <a href="#trust" onClick={() => setMobileMenuOpen(false)}>Trust &amp; Security</a>
            <a href="#faq" onClick={() => setMobileMenuOpen(false)}>FAQ</a>
          </nav>
        )}
      </header>

      <main style={{ flex: 1 }}>
        {/* HERO — Immediate Split Layout (Brand & Actions Left, Direct Login Right) */}
        <section className="cw-landing-fold">
          <div className="cw-container cw-hero-grid cw-enter">
            <div>
              <p style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--cw-primary)', marginBottom: 12 }}>
                Personal &amp; Business Lending
              </p>
              <h1 style={{ fontSize: 'clamp(2.05rem, 3.6vw, 2.75rem)', fontWeight: 800, color: 'var(--cw-heading)', lineHeight: 1.07, letterSpacing: '-0.035em' }}>
                Your Financial Goals. A Clearer Path Forward.
              </h1>
              <p style={{ marginTop: 16, fontSize: '1.02rem', color: 'var(--cw-slate)', lineHeight: 1.62, maxWidth: 490 }}>
                Apply online with upfront payment estimates, private document uploads and responsive human review from submission to decision.
              </p>

              <div style={{ marginTop: 24, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link to={user?.role === 'user' ? '/apply' : '/register'} className="cw-btn cw-btn-primary cw-btn-lg">
                  Apply for a Loan <ArrowRight size={16} />
                </Link>
                <a href="#calculator" className="cw-btn cw-btn-secondary cw-btn-lg">
                  <Calculator size={16} /> Estimate Monthly Payments
                </a>
              </div>

              <ClearPathwayIllustration />
            </div>

            {/* Right Side — Direct Login Form (Above the Fold) */}
            <div id="login-panel" className="cw-landing-login-card">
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

        {/* 1. How It Works — Three Visually Connected Steps */}
        <RevealSection id="how-it-works" className="cw-landing-section" style={{ background: 'var(--cw-surface)' }}>
          <div className="cw-container">
            <div style={{ maxWidth: 540, marginBottom: 34 }}>
              <p className="cw-page-eyebrow">How It Works</p>
              <h2 className="cw-page-title">Three connected steps to a clear decision</h2>
            </div>

            <div className="cw-steps-track">
              {HOW_IT_WORKS_STEPS.map((item, idx) => (
                <div key={item.step} className="cw-step-col">
                  <div className="cw-step-head">
                    <span className="cw-step-badge">{item.step}</span>
                    {idx < HOW_IT_WORKS_STEPS.length - 1 && <span className="cw-step-connector" aria-hidden="true" />}
                  </div>
                  <h3 style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--cw-heading)', marginTop: 4 }}>{item.title}</h3>
                  <p className="cw-page-sub" style={{ marginTop: 0 }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </RevealSection>

        {/* 2. Product Features — Visual Feature Sections */}
        <RevealSection id="features" className="cw-landing-section" style={{ background: '#FAF9F6' }}>
          <div className="cw-container cw-stack" style={{ gap: 56 }}>
            <div className="cw-feature-row-split">
              <GuidedFlowPreviewVisual />
              <div>
                <p className="cw-page-eyebrow">Structured Intake</p>
                <h2 className="cw-page-title">Guided from start to review</h2>
                <p className="cw-page-sub" style={{ marginTop: 10, fontSize: '0.96rem', maxWidth: 440 }}>
                  Move through four clear steps with upfront validation and a concise summary before submitting your loan request.
                </p>
                <div style={{ marginTop: 18 }}>
                  <Link to={user?.role === 'user' ? '/apply' : '/register'} className="cw-btn cw-btn-secondary">
                    Begin Application <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            </div>

            <div className="cw-feature-row-split">
              <div>
                <p className="cw-page-eyebrow">Live Updates</p>
                <h2 className="cw-page-title">Visibility at every milestone</h2>
                <p className="cw-page-sub" style={{ marginTop: 10, fontSize: '0.96rem', maxWidth: 440 }}>
                  See exactly where your application stands, reply directly to specialist requests and manage all uploaded verification files in one place.
                </p>
                <div style={{ marginTop: 18 }}>
                  <a href="#login-panel" className="cw-btn cw-btn-secondary">
                    Sign In to Track File <ArrowRight size={15} />
                  </a>
                </div>
              </div>
              <TrackingMilestoneVisual />
            </div>
          </div>
        </RevealSection>

        {/* 3. Interactive EMI Calculator */}
        <RevealSection id="calculator" className="cw-landing-section" style={{ background: 'var(--cw-surface)' }}>
          <div className="cw-container">
            <LoanCalculators compactHeader />
          </div>
        </RevealSection>

        {/* 4. Trust & Security */}
        <RevealSection id="trust" className="cw-landing-section" style={{ background: '#FAF9F6' }}>
          <div className="cw-container cw-trust-editorial">
            <div>
              <p className="cw-page-eyebrow">Trust &amp; Security</p>
              <h2 className="cw-page-title">Built to protect your data and your decision</h2>
              <p className="cw-page-sub" style={{ marginTop: 10, fontSize: '0.96rem', maxWidth: 420 }}>
                CreditWise keeps borrower files strictly separated from internal operations while ensuring real specialists own every final lending decision.
              </p>
            </div>

            <div>
              <div className="cw-trust-row">
                <span className="cw-kpi-icon cw-kpi-icon-blue" aria-hidden="true"><Lock size={17} /></span>
                <div>
                  <h3 style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Protected Document Handling</h3>
                  <p className="cw-page-sub" style={{ marginTop: 4 }}>
                    Uploads accept verified PDF, PNG and JPG formats up to 5 MB and stay private to your account and assigned reviewers.
                  </p>
                </div>
              </div>
              <div className="cw-trust-row">
                <span className="cw-kpi-icon cw-kpi-icon-success" aria-hidden="true"><ShieldCheck size={17} /></span>
                <div>
                  <h3 style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Specialist Human Underwriting</h3>
                  <p className="cw-page-sub" style={{ marginTop: 4 }}>
                    Risk analytics support our team on affordability without issuing automated denials—every outcome includes written rationale.
                  </p>
                </div>
              </div>
              <div className="cw-trust-row">
                <span className="cw-kpi-icon cw-kpi-icon-navy" aria-hidden="true"><FileCheck2 size={17} /></span>
                <div>
                  <h3 style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Account Role Separation</h3>
                  <p className="cw-page-sub" style={{ marginTop: 4 }}>
                    Dedicated customer sessions isolate borrower data, notifications and application actions across the portal.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </RevealSection>

        {/* 5. FAQ */}
        <RevealSection id="faq" className="cw-landing-section" style={{ background: 'var(--cw-surface)', borderBottom: 'none' }}>
          <div className="cw-container cw-faq-editorial">
            <div>
              <p className="cw-page-eyebrow">FAQ</p>
              <h2 className="cw-page-title">Common questions</h2>
              <p className="cw-page-sub" style={{ marginTop: 8 }}>
                Straight answers about documents, calculators and review timing.
              </p>
            </div>

            <div>
              {LANDING_FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx
                return (
                  <div key={faq.q} className="cw-faq-line-item">
                    <button
                      type="button"
                      className="cw-faq-trigger"
                      style={{ paddingLeft: 0, paddingRight: 0 }}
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
                    {isOpen && <div className="cw-faq-body" style={{ paddingLeft: 0, paddingRight: 0 }}>{faq.a}</div>}
                  </div>
                )
              })}
            </div>
          </div>
        </RevealSection>
      </main>

      {/* 6. Professional Footer */}
      <footer style={{ background: 'var(--cw-navy)', color: '#CBD5E1', padding: '44px 0' }}>
        <div className="cw-container">
          <div className="cw-row-between" style={{ alignItems: 'flex-start', gap: 32 }}>
            <div style={{ maxWidth: 320 }}>
              <Logo subtitle="Lending Platform" dark markColor="blue" />
              <p style={{ marginTop: 12, fontSize: '0.82rem', color: '#94A3B8', lineHeight: 1.6 }}>
                Clear personal and business loan applications with upfront payment estimates and specialist review.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 44, flexWrap: 'wrap', fontSize: '0.84rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <strong style={{ color: '#FFFFFF', fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Account</strong>
                <a href="#login-panel">Sign In</a>
                <Link to="/register">Create an Account</Link>
                <Link to="/forgot-password">Forgot Password</Link>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <strong style={{ color: '#FFFFFF', fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Platform</strong>
                <a href="#how-it-works">How It Works</a>
                <a href="#features">Product Features</a>
                <a href="#calculator">EMI Calculator</a>
                <a href="#trust">Trust &amp; Security</a>
                <a href="#faq">FAQ</a>
              </div>
            </div>
          </div>
          <div style={{ marginTop: 32, paddingTop: 18, borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, fontSize: '0.78rem', color: '#94A3B8' }}>
            <span>&copy; {new Date().getFullYear()} CreditWise. All rights reserved.</span>
            <span>Customer Lending Portal</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
