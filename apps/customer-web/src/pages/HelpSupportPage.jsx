import { HelpCircle, ShieldCheck, FileText, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'

const FAQS = [
  {
    q: 'How does CreditWise evaluate my loan application?',
    a: 'Every application goes through server-side Debt-to-Income calculation and calibrated risk assessment as decision support. Final lending decisions are always reviewed and confirmed by an authorized human underwriter.',
  },
  {
    q: 'What document formats are accepted?',
    a: 'You may upload PDF, PNG, or JPG files up to 5 MB each. All uploads are verified before storage and accessible only to you and assigned underwriters.',
  },
  {
    q: 'What happens when underwriting requests additional information?',
    a: 'You receive an in-app and email alert. Open your Application Details page or Document Submission page to respond or attach supporting files; your status automatically returns to Pending Review.',
  },
]

export default function HelpSupportPage() {
  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <h1 className="cw-page-title">Help &amp; Customer Support</h1>
          <p className="cw-page-sub">Guidance on loan underwriting, affordability checks, and document verification.</p>
        </div>
        <Link to="/apply" className="cw-btn cw-btn-primary">Start Application</Link>
      </div>

      <div className="cw-grid-3">
        <div className="cw-card cw-card-interactive">
          <div className="cw-kpi-icon cw-kpi-icon-blue" style={{ marginBottom: 12 }}><ShieldCheck size={18} /></div>
          <h2 style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Human Review SLA</h2>
          <p className="cw-page-sub" style={{ marginTop: 6 }}>Standard applications are reviewed by licensed specialists within 1–3 business days.</p>
        </div>
        <div className="cw-card cw-card-interactive">
          <div className="cw-kpi-icon cw-kpi-icon-success" style={{ marginBottom: 12 }}><FileText size={18} /></div>
          <h2 style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--cw-heading)' }}>DTI Guidelines</h2>
          <p className="cw-page-sub" style={{ marginTop: 6 }}>Keeping combined debt-to-income at or below 35% strengthens affordability.</p>
        </div>
        <div className="cw-card cw-card-interactive">
          <div className="cw-kpi-icon cw-kpi-icon-warn" style={{ marginBottom: 12 }}><Mail size={18} /></div>
          <h2 style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Borrower Support</h2>
          <p className="cw-page-sub" style={{ marginTop: 6 }}>Reference your 8-character application code on support inquiries or document follow-ups.</p>
        </div>
      </div>

      <section className="cw-card cw-stack" style={{ gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <HelpCircle size={18} style={{ color: 'var(--cw-primary)' }} />
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Frequently Asked Questions</h2>
        </div>
        {FAQS.map((item) => (
          <div key={item.q} className="cw-card-muted">
            <h3 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--cw-heading)' }}>{item.q}</h3>
            <p className="cw-page-sub" style={{ marginTop: 6 }}>{item.a}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
