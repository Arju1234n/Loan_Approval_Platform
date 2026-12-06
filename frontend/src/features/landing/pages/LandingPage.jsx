import { Link } from 'react-router-dom'
import {
  CreditCard, ShieldCheck, Cpu, ArrowRight, CheckCircle2,
  BarChart3, Lock, FileSpreadsheet, Layers,
} from 'lucide-react'
import { useAuth } from '../../../hooks/useAuth'
import './LandingPage.css'

const CAPABILITIES = [
  {
    icon: Cpu,
    title: 'Local Scikit-Learn Risk Scoring',
    desc: 'Trained locally on 4 supervised classifiers with calibrated probability scoring and explainable risk factors—zero external AI APIs.',
  },
  {
    icon: ShieldCheck,
    title: 'Human-in-the-Loop Underwriting',
    desc: 'ML output serves strictly as decision support. Every application enters Pending Review for verified admin approval, decline, or info requests.',
  },
  {
    icon: Lock,
    title: 'Server-Verified Financial Checks',
    desc: 'Debt-to-Income ratio is computed server-side from verified income and debt obligations alongside JWT RBAC, rate limits, and audit logs.',
  },
  {
    icon: BarChart3,
    title: 'Real-Time MongoDB Analytics',
    desc: 'Track portfolio approval rates, risk distribution, loan brackets, and live ML evaluation metrics via MongoDB aggregation pipelines.',
  },
]

const WORKFLOW_STEPS = [
  'Register and complete the 18-feature financial profile with verified debt obligations.',
  'Express validates inputs, computes authoritative DTI, and calls FastAPI ML inference.',
  'Application enters Pending Review with calibrated risk class and factor breakdown.',
  'Underwriting admin approves, declines, or requests additional info with mandatory audit notes.',
]

export default function LandingPage() {
  const { user } = useAuth()
  const portalTarget = user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/login'

  return (
    <div className="landing-page">
      <header className="landing-nav">
        <div className="landing-brand">
          <div className="landing-brand-icon">
            <CreditCard size={18} strokeWidth={2.4} />
          </div>
          <div>
            <span className="landing-brand-name">CreditWise</span>
            <span className="landing-brand-sub">Credit Risk Platform</span>
          </div>
        </div>

        <nav className="landing-nav-actions">
          {user ? (
            <Link to={portalTarget} className="cw-btn cw-btn-primary">
              Go to Dashboard <ArrowRight size={15} />
            </Link>
          ) : (
            <>
              <Link to="/login" className="cw-btn cw-btn-secondary">Sign In</Link>
              <Link to="/register" className="cw-btn cw-btn-primary">
                Get Started <ArrowRight size={15} />
              </Link>
            </>
          )}
        </nav>
      </header>

      <main className="landing-main">
        <section className="hero-section">
          <div className="hero-badge">
            <Layers size={13} />
            <span>MERN + FastAPI + Scikit-Learn Risk Engine</span>
          </div>
          <h1>
            Transparent Credit Risk Assessment &amp;{' '}
            <span className="hero-gradient">Underwriting Workflow</span>
          </h1>
          <p className="hero-subtitle">
            CreditWise pairs a locally trained Scikit-learn credit risk pipeline with strict
            server-side validation, human-in-the-loop underwriting review, and immutable audit trails.
          </p>
          <div className="hero-ctas">
            <Link to={user ? '/apply' : '/register'} className="cw-btn cw-btn-primary hero-cta-lg">
              {user ? 'Submit Loan Application' : 'Create Applicant Account'}
              <ArrowRight size={16} />
            </Link>
            <Link to={portalTarget} className="cw-btn cw-btn-secondary hero-cta-lg">
              {user ? 'Open Dashboard' : 'Applicant Sign In'}
            </Link>
          </div>
        </section>

        <section className="capabilities-grid" aria-label="Platform capabilities">
          {CAPABILITIES.map(({ icon: Icon, title, desc }) => (
            <article key={title} className="capability-card">
              <div className="capability-icon"><Icon size={20} /></div>
              <h2>{title}</h2>
              <p>{desc}</p>
            </article>
          ))}
        </section>

        <section className="workflow-card">
          <div className="workflow-header">
            <FileSpreadsheet size={18} style={{ color: 'var(--brand-light)' }} />
            <div>
              <h2>End-to-End Loan Decision Lifecycle</h2>
              <p>Clear separation between ML risk recommendations and final lending authority.</p>
            </div>
          </div>
          <ol className="workflow-steps">
            {WORKFLOW_STEPS.map((step, index) => (
              <li key={step}>
                <span className="step-num">{index + 1}</span>
                <span>{step}</span>
                <CheckCircle2 size={15} className="step-check" />
              </li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  )
}
