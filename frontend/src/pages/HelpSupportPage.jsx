import { useState } from 'react'
import { HelpCircle, ShieldCheck, FileText, Mail, ChevronDown } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, CardHeader } from '../components/Card'
import { SearchBar } from '../components/FormField'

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
  {
    q: 'How is the projected DTI ratio calculated?',
    a: 'CreditWise divides your combined recurring monthly debt obligations plus estimated monthly loan installment by your combined monthly applicant and co-applicant income, targeting ≤ 35% for strong affordability.',
  },
]

export default function HelpSupportPage() {
  const [openIdx, setOpenIdx] = useState(0)
  const [query, setQuery] = useState('')

  const visibleFaqs = FAQS.filter((item) => {
    if (!query.trim()) return true
    const q = query.trim().toLowerCase()
    return item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
  })

  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <p className="cw-page-eyebrow">Support Center</p>
          <h1 className="cw-page-title">Help &amp; Customer Support</h1>
          <p className="cw-page-sub">Guidance on loan underwriting, affordability checks, and document verification.</p>
        </div>
        <Link to="/apply" className="cw-btn cw-btn-primary">Start Application</Link>
      </div>

      <div className="cw-grid-3">
        <Card interactive>
          <div className="cw-kpi-icon cw-kpi-icon-blue" style={{ marginBottom: 14 }}><ShieldCheck size={18} /></div>
          <h2 style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Human Review SLA</h2>
          <p className="cw-page-sub" style={{ marginTop: 6 }}>Standard applications are reviewed by licensed specialists within 1–3 business days.</p>
        </Card>
        <Card interactive>
          <div className="cw-kpi-icon cw-kpi-icon-success" style={{ marginBottom: 14 }}><FileText size={18} /></div>
          <h2 style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--cw-heading)' }}>DTI Guidelines</h2>
          <p className="cw-page-sub" style={{ marginTop: 6 }}>Keeping combined debt-to-income at or below 35% strengthens affordability.</p>
        </Card>
        <Card interactive>
          <div className="cw-kpi-icon cw-kpi-icon-warn" style={{ marginBottom: 14 }}><Mail size={18} /></div>
          <h2 style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Borrower Support</h2>
          <p className="cw-page-sub" style={{ marginTop: 6 }}>Reference your 8-character application code on support inquiries or document follow-ups.</p>
        </Card>
      </div>

      <Card className="cw-stack" style={{ gap: 14 }}>
        <CardHeader
          title="Frequently Asked Questions"
          subtitle="Clear answers about our underwriting standards"
          action={<HelpCircle size={18} style={{ color: 'var(--cw-primary)' }} />}
        />
        <SearchBar
          ariaLabel="Search support topics"
          placeholder="Search underwriting, DTI, or document questions..."
          value={query}
          onChange={setQuery}
          style={{ maxWidth: 420 }}
        />
        {visibleFaqs.length === 0 ? (
          <p className="cw-page-sub">No FAQ entries match "{query}". Clear search to view all topics.</p>
        ) : visibleFaqs.map((item, idx) => {
          const isOpen = openIdx === idx
          return (
            <div key={item.q} className="cw-faq-item">
              <button
                type="button"
                className="cw-faq-trigger"
                aria-expanded={isOpen}
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
              >
                <span>{item.q}</span>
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
              {isOpen && <div className="cw-faq-body">{item.a}</div>}
            </div>
          )
        })}
      </Card>
    </div>
  )
}
