import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Check, ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react'
import {
  EMPLOYMENT_STATUSES,
  EDUCATION_LEVELS,
  MARITAL_STATUSES,
  GENDERS,
  EMPLOYER_CATEGORIES,
  LOAN_PURPOSES,
  PROPERTY_AREAS,
} from '@creditwise/shared-types'
import { formatINR, formatPercent, calculateDtiPreview, calculateEstimatedEmi } from '@creditwise/shared-utils'
import { ENDPOINTS } from '@creditwise/api-contracts'
import api from '../services/api'

const STEPS = [
  'Personal Information',
  'Employment & Income',
  'Obligations & Assets',
  'Loan Details & Review',
]

const INITIAL_FORM = {
  age: '30',
  gender: 'Male',
  maritalStatus: 'Married',
  dependents: '0',
  educationLevel: 'Graduate',
  propertyArea: 'Urban',
  employmentStatus: 'Salaried',
  employerCategory: 'MNC',
  income: '',
  coApplicantIncome: '0',
  creditScore: '740',
  existingLoans: '0',
  monthlyDebtObligations: '0',
  savings: '0',
  collateralValue: '0',
  loanAmount: '',
  loanTerm: '36',
  loanPurpose: 'Home',
}

export default function ApplyPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState(INITIAL_FORM)
  const [stepError, setStepError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [idempotencyKey] = useState(() => (
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `cw-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  ))

  const updateField = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value }
      if (field === 'employmentStatus' && value === 'Unemployed') {
        next.employerCategory = 'Unemployed'
      }
      return next
    })
    setStepError('')
  }

  const dtiPreview = useMemo(() => calculateDtiPreview({
    income: Number(form.income),
    coApplicantIncome: Number(form.coApplicantIncome || 0),
    monthlyDebtObligations: Number(form.monthlyDebtObligations || 0),
    loanAmount: Number(form.loanAmount || 0),
    loanTerm: Number(form.loanTerm || 1),
  }), [form])

  const estimatedEmi = useMemo(() => calculateEstimatedEmi({
    loanAmount: Number(form.loanAmount || 0),
    loanTerm: Number(form.loanTerm || 1),
  }), [form.loanAmount, form.loanTerm])

  const validateStep = (targetStep) => {
    if (targetStep === 0) {
      const age = Number(form.age)
      if (!Number.isInteger(age) || age < 19 || age > 99) {
        return 'Applicant age must be an integer between 19 and 99.'
      }
      const deps = Number(form.dependents)
      if (!Number.isInteger(deps) || deps < 0 || deps > 15) {
        return 'Dependents must be between 0 and 15.'
      }
    }
    if (targetStep === 1) {
      const inc = Number(form.income)
      if (!Number.isFinite(inc) || inc <= 0) {
        return 'Monthly applicant income must be greater than ₹0.'
      }
      if (Number(form.coApplicantIncome || 0) < 0) {
        return 'Co-applicant income cannot be negative.'
      }
      if (form.employmentStatus === 'Unemployed' && form.employerCategory !== 'Unemployed') {
        return 'Employer category must be Unemployed when employment status is Unemployed.'
      }
    }
    if (targetStep === 2) {
      const cs = Number(form.creditScore)
      if (!Number.isInteger(cs) || cs < 300 || cs > 900) {
        return 'Credit score must be between 300 and 900.'
      }
      const existing = Number(form.existingLoans || 0)
      const debt = Number(form.monthlyDebtObligations || 0)
      if (existing < 0 || existing > 50) return 'Existing loans must be between 0 and 50.'
      if (debt < 0) return 'Monthly debt obligations cannot be negative.'
      if (existing > 0 && debt <= 0) {
        return 'Monthly debt obligations must be entered when existing loans > 0.'
      }
      if (Number(form.savings || 0) < 0 || Number(form.collateralValue || 0) < 0) {
        return 'Savings and collateral values cannot be negative.'
      }
    }
    if (targetStep === 3) {
      const amount = Number(form.loanAmount)
      const term = Number(form.loanTerm)
      if (!Number.isFinite(amount) || amount <= 0) {
        return 'Loan amount must be greater than ₹0.'
      }
      if (!Number.isInteger(term) || term < 1 || term > 360) {
        return 'Loan term must be between 1 and 360 months.'
      }
    }
    return ''
  }

  const handleNext = () => {
    const err = validateStep(step)
    if (err) {
      setStepError(err)
      return
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (submitting) return
    const err = validateStep(3)
    if (err) {
      setStepError(err)
      return
    }
    setSubmitting(true)
    setStepError('')
    try {
      const payload = {
        age: Number(form.age),
        gender: form.gender,
        maritalStatus: form.maritalStatus,
        dependents: Number(form.dependents || 0),
        educationLevel: form.educationLevel,
        propertyArea: form.propertyArea,
        employmentStatus: form.employmentStatus,
        employerCategory: form.employmentStatus === 'Unemployed' ? 'Unemployed' : form.employerCategory,
        income: Number(form.income),
        coApplicantIncome: Number(form.coApplicantIncome || 0),
        creditScore: Number(form.creditScore),
        existingLoans: Number(form.existingLoans || 0),
        monthlyDebtObligations: Number(form.monthlyDebtObligations || 0),
        savings: Number(form.savings || 0),
        collateralValue: Number(form.collateralValue || 0),
        loanAmount: Number(form.loanAmount),
        loanTerm: Number(form.loanTerm),
        loanPurpose: form.loanPurpose,
        idempotencyKey,
      }
      const { data } = await api.post(ENDPOINTS.APPLICATIONS.CREATE, payload, {
        headers: { 'X-Idempotency-Key': idempotencyKey },
      })
      toast.success('Application submitted for underwriting review')
      navigate(`/applications/${data.data._id}`)
    } catch (submitErr) {
      setStepError(submitErr.message)
      setSubmitting(false)
    }
  }

  const dtiColor = dtiPreview === null ? 'var(--cw-primary)'
    : dtiPreview <= 0.35 ? 'var(--cw-success-solid)'
    : dtiPreview < 0.5 ? 'var(--cw-warn-solid)'
    : 'var(--cw-danger-solid)'

  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <h1 className="cw-page-title">New Loan Application</h1>
          <p className="cw-page-sub">Complete all four sections carefully. Authoritative DTI and risk scoring are verified on the server upon submission.</p>
        </div>
        <span className="cw-badge cw-badge-info">
          <ShieldCheck size={13} /> Step {step + 1} of {STEPS.length}
        </span>
      </div>

      {/* Progress Stepper */}
      <ol aria-label="Application steps" className="cw-step-rail">
        {STEPS.map((label, idx) => {
          const active = idx === step
          const done = idx < step
          return (
            <li key={label} className={`cw-step-item${active ? ' active' : done ? ' done' : ''}`}>
              <span
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  background: active ? 'var(--cw-primary)' : done ? 'var(--cw-success-solid)' : 'var(--cw-bg-subtle)',
                  color: active || done ? '#FFFFFF' : 'var(--cw-slate)',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                {done ? <Check size={13} /> : idx + 1}
              </span>
              <span style={{ fontSize: '0.82rem', fontWeight: active ? 700 : 600, color: 'var(--cw-heading)' }}>{label}</span>
            </li>
          )
        })}
      </ol>

      {stepError && <div className="cw-alert cw-alert-danger" role="alert">{stepError}</div>}

      <div className="cw-split-grid">
        <form onSubmit={handleSubmit} className="cw-card">
          {step === 0 && (
            <div className="cw-stack" style={{ gap: 18 }}>
              <div>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Personal &amp; Household Information</h2>
                <p className="cw-field-hint">Gender and marital status are collected strictly for fairness auditing and excluded from scoring.</p>
              </div>
              <div className="cw-grid-2">
                <div className="cw-field">
                  <label htmlFor="age" className="cw-label">Age (19–99)</label>
                  <input id="age" type="number" className="cw-input" value={form.age} onChange={(e) => updateField('age', e.target.value)} required />
                </div>
                <div className="cw-field">
                  <label htmlFor="gender" className="cw-label">Gender</label>
                  <select id="gender" className="cw-select" value={form.gender} onChange={(e) => updateField('gender', e.target.value)}>
                    {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
                <div className="cw-field">
                  <label htmlFor="maritalStatus" className="cw-label">Marital Status</label>
                  <select id="maritalStatus" className="cw-select" value={form.maritalStatus} onChange={(e) => updateField('maritalStatus', e.target.value)}>
                    {MARITAL_STATUSES.map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div className="cw-field">
                  <label htmlFor="dependents" className="cw-label">Dependents</label>
                  <input id="dependents" type="number" min="0" max="15" className="cw-input" value={form.dependents} onChange={(e) => updateField('dependents', e.target.value)} />
                </div>
                <div className="cw-field">
                  <label htmlFor="educationLevel" className="cw-label">Education Level</label>
                  <select id="educationLevel" className="cw-select" value={form.educationLevel} onChange={(e) => updateField('educationLevel', e.target.value)}>
                    {EDUCATION_LEVELS.map((ed) => <option key={ed} value={ed}>{ed}</option>)}
                  </select>
                </div>
                <div className="cw-field">
                  <label htmlFor="propertyArea" className="cw-label">Property Area</label>
                  <select id="propertyArea" className="cw-select" value={form.propertyArea} onChange={(e) => updateField('propertyArea', e.target.value)}>
                    {PROPERTY_AREAS.map((area) => <option key={area} value={area}>{area}</option>)}
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="cw-stack" style={{ gap: 18 }}>
              <div>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Employment &amp; Income Details</h2>
                <p className="cw-field-hint">Enter verified gross monthly earnings before tax and deductions.</p>
              </div>
              <div className="cw-grid-2">
                <div className="cw-field">
                  <label htmlFor="employmentStatus" className="cw-label">Employment Status</label>
                  <select id="employmentStatus" className="cw-select" value={form.employmentStatus} onChange={(e) => updateField('employmentStatus', e.target.value)}>
                    {EMPLOYMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="cw-field">
                  <label htmlFor="employerCategory" className="cw-label">Employer Category</label>
                  <select
                    id="employerCategory"
                    className="cw-select"
                    value={form.employerCategory}
                    disabled={form.employmentStatus === 'Unemployed'}
                    onChange={(e) => updateField('employerCategory', e.target.value)}
                  >
                    {EMPLOYER_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="cw-field">
                  <label htmlFor="income" className="cw-label">Applicant Monthly Income (₹)</label>
                  <input id="income" type="number" min="1" className="cw-input" value={form.income} onChange={(e) => updateField('income', e.target.value)} placeholder="e.g. 85000" required />
                </div>
                <div className="cw-field">
                  <label htmlFor="coApplicantIncome" className="cw-label">Co-Applicant Monthly Income (₹)</label>
                  <input id="coApplicantIncome" type="number" min="0" className="cw-input" value={form.coApplicantIncome} onChange={(e) => updateField('coApplicantIncome', e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="cw-stack" style={{ gap: 18 }}>
              <div>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Credit History, Debt &amp; Collateral</h2>
                <p className="cw-field-hint">Disclose existing active loans and recurring monthly debt payments accurately.</p>
              </div>
              <div className="cw-grid-2">
                <div className="cw-field">
                  <label htmlFor="creditScore" className="cw-label">Credit Score (300–900)</label>
                  <input id="creditScore" type="number" min="300" max="900" className="cw-input" value={form.creditScore} onChange={(e) => updateField('creditScore', e.target.value)} required />
                </div>
                <div className="cw-field">
                  <label htmlFor="existingLoans" className="cw-label">Active Existing Loans</label>
                  <input id="existingLoans" type="number" min="0" max="50" className="cw-input" value={form.existingLoans} onChange={(e) => updateField('existingLoans', e.target.value)} />
                </div>
                <div className="cw-field">
                  <label htmlFor="monthlyDebtObligations" className="cw-label">Monthly Debt Obligations (₹)</label>
                  <input id="monthlyDebtObligations" type="number" min="0" className="cw-input" value={form.monthlyDebtObligations} onChange={(e) => updateField('monthlyDebtObligations', e.target.value)} />
                  <span className="cw-field-hint">Required if active existing loans &gt; 0.</span>
                </div>
                <div className="cw-field">
                  <label htmlFor="savings" className="cw-label">Liquid Savings Balance (₹)</label>
                  <input id="savings" type="number" min="0" className="cw-input" value={form.savings} onChange={(e) => updateField('savings', e.target.value)} />
                </div>
                <div className="cw-field">
                  <label htmlFor="collateralValue" className="cw-label">Collateral Value (₹)</label>
                  <input id="collateralValue" type="number" min="0" className="cw-input" value={form.collateralValue} onChange={(e) => updateField('collateralValue', e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="cw-stack" style={{ gap: 18 }}>
              <div>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Loan Terms &amp; Review Before Submission</h2>
                <p className="cw-field-hint">Verify your requested amount and term carefully prior to submitting.</p>
              </div>
              <div className="cw-grid-3">
                <div className="cw-field">
                  <label htmlFor="loanAmount" className="cw-label">Requested Loan Amount (₹)</label>
                  <input id="loanAmount" type="number" min="1" className="cw-input" value={form.loanAmount} onChange={(e) => updateField('loanAmount', e.target.value)} placeholder="e.g. 500000" required />
                </div>
                <div className="cw-field">
                  <label htmlFor="loanTerm" className="cw-label">Loan Term (Months)</label>
                  <input id="loanTerm" type="number" min="1" max="360" className="cw-input" value={form.loanTerm} onChange={(e) => updateField('loanTerm', e.target.value)} required />
                </div>
                <div className="cw-field">
                  <label htmlFor="loanPurpose" className="cw-label">Loan Purpose</label>
                  <select id="loanPurpose" className="cw-select" value={form.loanPurpose} onChange={(e) => updateField('loanPurpose', e.target.value)}>
                    {LOAN_PURPOSES.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>

              <div className="cw-card-muted">
                <h3 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--cw-heading)', marginBottom: 12 }}>
                  Review Before Submission
                </h3>
                <div className="cw-grid-2">
                  <div>
                    <span className="cw-field-hint">Borrower Profile</span>
                    <p style={{ fontWeight: 600, fontSize: '0.88rem' }}>{form.employmentStatus} ({form.employerCategory}) &middot; {form.propertyArea}</p>
                  </div>
                  <div>
                    <span className="cw-field-hint">Credit Score &amp; Savings</span>
                    <p style={{ fontWeight: 600, fontSize: '0.88rem' }}>{form.creditScore} &middot; {formatINR(form.savings)}</p>
                  </div>
                  <div>
                    <span className="cw-field-hint">Requested Loan</span>
                    <p style={{ fontWeight: 600, fontSize: '0.88rem' }}>{form.loanPurpose} &middot; {formatINR(form.loanAmount || 0)} ({form.loanTerm}m)</p>
                  </div>
                  <div>
                    <span className="cw-field-hint">Collateral Coverage</span>
                    <p style={{ fontWeight: 600, fontSize: '0.88rem' }}>{formatINR(form.collateralValue)}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div style={{ marginTop: 24, paddingTop: 18, borderTop: '1px solid var(--cw-border)', display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <button
              type="button"
              className="cw-btn cw-btn-secondary"
              disabled={step === 0 || submitting}
              onClick={() => { setStepError(''); setStep((s) => Math.max(0, s - 1)) }}
            >
              <ArrowLeft size={15} /> Previous
            </button>

            {step < STEPS.length - 1 ? (
              <button type="button" className="cw-btn cw-btn-primary" onClick={handleNext}>
                Continue <ArrowRight size={15} />
              </button>
            ) : (
              <button id="apply-submit" type="submit" className="cw-btn cw-btn-primary" disabled={submitting}>
                {submitting ? 'Submitting Application...' : 'Submit Application'}
              </button>
            )}
          </div>
        </form>

        {/* Live DTI & EMI Preview Card */}
        <aside className="cw-card" aria-label="Live affordability preview" style={{ position: 'sticky', top: 88 }}>
          <span className="cw-badge cw-badge-neutral" style={{ marginBottom: 12 }}>Live Affordability Preview</span>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--cw-heading)' }}>Debt-to-Income &amp; EMI</h2>

          <div className="cw-stack" style={{ gap: 14, marginTop: 16 }}>
            <div className="cw-card-muted">
              <span className="cw-field-hint">Combined Monthly Income</span>
              <p className="cw-tabular" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--cw-heading)' }}>
                {formatINR(Number(form.income || 0) + Number(form.coApplicantIncome || 0))}/mo
              </p>
            </div>
            <div className="cw-card-muted">
              <span className="cw-field-hint">Estimated Monthly EMI (10.5% ref)</span>
              <p className="cw-tabular" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--cw-heading)' }}>
                {formatINR(estimatedEmi)}/mo
              </p>
            </div>
            <div className="cw-card-muted">
              <div className="cw-row-between" style={{ marginBottom: 8 }}>
                <span className="cw-field-hint">Projected DTI Ratio</span>
                <strong className="cw-tabular" style={{ color: 'var(--cw-heading)' }}>
                  {dtiPreview !== null ? formatPercent(dtiPreview) : '—'}
                </strong>
              </div>
              <div className="cw-meter-track">
                <div style={{ width: `${Math.min(100, (dtiPreview || 0) * 100)}%`, height: '100%', background: dtiColor, transition: 'width 0.2s ease' }} />
              </div>
              <p className="cw-field-hint" style={{ marginTop: 8 }}>
                Underwriters target &le; 35% DTI for optimal repayment capacity.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
