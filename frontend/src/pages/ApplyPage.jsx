import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeft, ArrowRight, ShieldCheck, IndianRupee, Calculator, CheckCircle2 } from 'lucide-react'
import {
  EMPLOYMENT_STATUSES,
  EDUCATION_LEVELS,
  MARITAL_STATUSES,
  GENDERS,
  EMPLOYER_CATEGORIES,
  LOAN_PURPOSES,
  PROPERTY_AREAS,
} from '../shared/types'
import { formatINR, formatPercent, calculateDtiPreview, calculateEstimatedEmi } from '../shared/utils'
import { ENDPOINTS } from '../shared/contracts'
import api from '../services/api'
import ProgressStepper from '../components/ProgressStepper'
import Button from '../components/Button'
import { FormField, Input, Select } from '../components/FormField'

const STEPS = [
  { label: 'Personal Information', caption: 'Step 01' },
  { label: 'Employment & Income', caption: 'Step 02' },
  { label: 'Obligations & Assets', caption: 'Step 03' },
  { label: 'Loan Details & Review', caption: 'Step 04' },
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

function getCreditBand(scoreNum) {
  if (!Number.isFinite(scoreNum) || scoreNum < 300) return { label: 'Enter 300–900', cls: 'cw-badge-neutral' }
  if (scoreNum >= 750) return { label: 'Strong Credit', cls: 'cw-badge-success' }
  if (scoreNum >= 650) return { label: 'Good Standing', cls: 'cw-badge-info' }
  return { label: 'Subprime / Higher Scrutiny', cls: 'cw-badge-warn' }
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

  const combinedIncome = Number(form.income || 0) + Number(form.coApplicantIncome || 0)
  const creditBand = getCreditBand(Number(form.creditScore))
  const progressPct = Math.round(((step + 1) / STEPS.length) * 100)
  const monthlyObligations = Number(form.monthlyDebtObligations || 0)
  const disposableAfterEmi = Math.max(0, combinedIncome - estimatedEmi - monthlyObligations)
  const dtiColor = dtiPreview === null ? 'var(--cw-primary)'
    : dtiPreview <= 0.35 ? 'var(--cw-success-solid)'
    : dtiPreview < 0.5 ? 'var(--cw-warn-solid)'
    : 'var(--cw-danger-solid)'

  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <p className="cw-page-eyebrow">Guided Lending Intake</p>
          <h1 className="cw-page-title">New Loan Application</h1>
          <p className="cw-page-sub">Complete all four sections carefully. Authoritative DTI and risk scoring are verified on the server upon submission.</p>
        </div>
        <span className="cw-badge cw-badge-info">
          <ShieldCheck size={13} /> Step {step + 1} of {STEPS.length} ({progressPct}%)
        </span>
      </div>

      <div className="cw-meter-track" style={{ height: 5 }} aria-hidden="true">
        <div style={{ width: `${progressPct}%`, height: '100%', background: 'var(--cw-primary)', transition: 'width 0.25s ease' }} />
      </div>

      <ProgressStepper steps={STEPS} currentStep={step} />

      {stepError && <div className="cw-alert cw-alert-danger" role="alert">{stepError}</div>}

      <div className="cw-split-grid">
        <form onSubmit={handleSubmit} className="cw-card">
          {step === 0 && (
            <div className="cw-stack" style={{ gap: 20 }}>
              <div style={{ borderBottom: '1px solid var(--cw-border-subtle)', paddingBottom: 14 }}>
                <h2 className="cw-card-title" style={{ fontSize: '1.1rem' }}>Personal &amp; Household Information</h2>
                <p className="cw-field-hint" style={{ marginTop: 4 }}>
                  Gender and marital status are collected strictly for fairness auditing and excluded from ML scoring.
                </p>
              </div>
              <div className="cw-grid-2">
                <FormField id="age" label="Age (19–99)" hint="Must be legal adult age (19–99)">
                  <Input id="age" type="number" value={form.age} onChange={(e) => updateField('age', e.target.value)} required />
                </FormField>
                <FormField id="gender" label="Gender">
                  <Select id="gender" value={form.gender} onChange={(e) => updateField('gender', e.target.value)}>
                    {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
                  </Select>
                </FormField>
                <FormField id="maritalStatus" label="Marital Status">
                  <Select id="maritalStatus" value={form.maritalStatus} onChange={(e) => updateField('maritalStatus', e.target.value)}>
                    {MARITAL_STATUSES.map((m) => <option key={m} value={m}>{m}</option>)}
                  </Select>
                </FormField>
                <FormField id="dependents" label="Dependents" hint="Financial dependents in household">
                  <Input id="dependents" type="number" min="0" max="15" value={form.dependents} onChange={(e) => updateField('dependents', e.target.value)} />
                </FormField>
                <FormField id="educationLevel" label="Education Level">
                  <Select id="educationLevel" value={form.educationLevel} onChange={(e) => updateField('educationLevel', e.target.value)}>
                    {EDUCATION_LEVELS.map((ed) => <option key={ed} value={ed}>{ed}</option>)}
                  </Select>
                </FormField>
                <FormField id="propertyArea" label="Property Area">
                  <Select id="propertyArea" value={form.propertyArea} onChange={(e) => updateField('propertyArea', e.target.value)}>
                    {PROPERTY_AREAS.map((area) => <option key={area} value={area}>{area}</option>)}
                  </Select>
                </FormField>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="cw-stack" style={{ gap: 20 }}>
              <div style={{ borderBottom: '1px solid var(--cw-border-subtle)', paddingBottom: 14 }}>
                <h2 className="cw-card-title" style={{ fontSize: '1.1rem' }}>Employment &amp; Income Details</h2>
                <p className="cw-field-hint" style={{ marginTop: 4 }}>Enter verified gross monthly earnings before tax and deductions.</p>
              </div>
              <div className="cw-grid-2">
                <FormField id="employmentStatus" label="Employment Status">
                  <Select id="employmentStatus" value={form.employmentStatus} onChange={(e) => updateField('employmentStatus', e.target.value)}>
                    {EMPLOYMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </Select>
                </FormField>
                <FormField
                  id="employerCategory"
                  label="Employer Category"
                  hint={form.employmentStatus === 'Unemployed' ? 'Automatically locked to Unemployed.' : 'Select primary employer sector'}
                >
                  <Select
                    id="employerCategory"
                    value={form.employerCategory}
                    disabled={form.employmentStatus === 'Unemployed'}
                    onChange={(e) => updateField('employerCategory', e.target.value)}
                  >
                    {EMPLOYER_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </Select>
                </FormField>
                <FormField id="income" label="Applicant Monthly Income (₹)">
                  <Input
                    id="income"
                    type="number"
                    min="1"
                    prefix={<IndianRupee size={14} />}
                    value={form.income}
                    onChange={(e) => updateField('income', e.target.value)}
                    placeholder="e.g. 85000"
                    required
                  />
                </FormField>
                <FormField id="coApplicantIncome" label="Co-Applicant Monthly Income (₹)" hint="Enter 0 if applying individually">
                  <Input
                    id="coApplicantIncome"
                    type="number"
                    min="0"
                    prefix={<IndianRupee size={14} />}
                    value={form.coApplicantIncome}
                    onChange={(e) => updateField('coApplicantIncome', e.target.value)}
                  />
                </FormField>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="cw-stack" style={{ gap: 20 }}>
              <div style={{ borderBottom: '1px solid var(--cw-border-subtle)', paddingBottom: 14 }}>
                <h2 className="cw-card-title" style={{ fontSize: '1.1rem' }}>Credit History, Debt &amp; Collateral</h2>
                <p className="cw-field-hint" style={{ marginTop: 4 }}>Disclose existing active loans and recurring monthly debt obligations accurately.</p>
              </div>
              <div className="cw-grid-2">
                <FormField
                  id="creditScore"
                  label="Credit Score (300–900)"
                  action={<span className={`cw-badge ${creditBand.cls}`}>{creditBand.label}</span>}
                >
                  <Input id="creditScore" type="number" min="300" max="900" value={form.creditScore} onChange={(e) => updateField('creditScore', e.target.value)} required />
                </FormField>
                <FormField id="existingLoans" label="Active Existing Loans">
                  <Input id="existingLoans" type="number" min="0" max="50" value={form.existingLoans} onChange={(e) => updateField('existingLoans', e.target.value)} />
                </FormField>
                <FormField
                  id="monthlyDebtObligations"
                  label="Monthly Debt Obligations (₹)"
                  hint="Required if active existing loans > 0."
                >
                  <Input
                    id="monthlyDebtObligations"
                    type="number"
                    min="0"
                    prefix={<IndianRupee size={14} />}
                    value={form.monthlyDebtObligations}
                    onChange={(e) => updateField('monthlyDebtObligations', e.target.value)}
                  />
                </FormField>
                <FormField id="savings" label="Liquid Savings Balance (₹)">
                  <Input
                    id="savings"
                    type="number"
                    min="0"
                    prefix={<IndianRupee size={14} />}
                    value={form.savings}
                    onChange={(e) => updateField('savings', e.target.value)}
                  />
                </FormField>
                <FormField id="collateralValue" label="Collateral Value (₹)" hint="Estimated market value of pledged security (0 if unsecured)">
                  <Input
                    id="collateralValue"
                    type="number"
                    min="0"
                    prefix={<IndianRupee size={14} />}
                    value={form.collateralValue}
                    onChange={(e) => updateField('collateralValue', e.target.value)}
                  />
                </FormField>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="cw-stack" style={{ gap: 20 }}>
              <div style={{ borderBottom: '1px solid var(--cw-border-subtle)', paddingBottom: 14 }}>
                <h2 className="cw-card-title" style={{ fontSize: '1.1rem' }}>Loan Terms &amp; Review Before Submission</h2>
                <p className="cw-field-hint" style={{ marginTop: 4 }}>Verify your requested amount and term carefully prior to submitting.</p>
              </div>
              <div className="cw-grid-3">
                <FormField id="loanAmount" label="Requested Loan Amount (₹)">
                  <Input
                    id="loanAmount"
                    type="number"
                    min="1"
                    prefix={<IndianRupee size={14} />}
                    value={form.loanAmount}
                    onChange={(e) => updateField('loanAmount', e.target.value)}
                    placeholder="e.g. 500000"
                    required
                  />
                </FormField>
                <FormField id="loanTerm" label="Loan Term (Months)">
                  <Input id="loanTerm" type="number" min="1" max="360" value={form.loanTerm} onChange={(e) => updateField('loanTerm', e.target.value)} required />
                </FormField>
                <FormField id="loanPurpose" label="Loan Purpose">
                  <Select id="loanPurpose" value={form.loanPurpose} onChange={(e) => updateField('loanPurpose', e.target.value)}>
                    {LOAN_PURPOSES.map((p) => <option key={p} value={p}>{p}</option>)}
                  </Select>
                </FormField>
              </div>

              <div className="cw-stack" style={{ gap: 12 }}>
                <div className="cw-row-between">
                  <h3 style={{ fontSize: '0.94rem', fontWeight: 700, color: 'var(--cw-heading)' }}>
                    Review Before Submission
                  </h3>
                  <span className="cw-badge cw-badge-info">Ready for Server Verification</span>
                </div>
                <div className="cw-kv-grid">
                  <div className="cw-kv-item">
                    <span className="cw-kv-label">Borrower Profile</span>
                    <span className="cw-kv-value" style={{ fontSize: '0.88rem' }}>
                      {form.employmentStatus} ({form.employerCategory}) &middot; {form.propertyArea}
                    </span>
                  </div>
                  <div className="cw-kv-item">
                    <span className="cw-kv-label">Combined Monthly Income</span>
                    <span className="cw-kv-value" style={{ fontSize: '0.88rem' }}>
                      {formatINR(combinedIncome)}/mo
                    </span>
                  </div>
                  <div className="cw-kv-item">
                    <span className="cw-kv-label">Credit Score &amp; Savings</span>
                    <span className="cw-kv-value" style={{ fontSize: '0.88rem' }}>
                      {form.creditScore} &middot; {formatINR(form.savings)}
                    </span>
                  </div>
                  <div className="cw-kv-item">
                    <span className="cw-kv-label">Requested Loan &amp; Collateral</span>
                    <span className="cw-kv-value" style={{ fontSize: '0.88rem' }}>
                      {form.loanPurpose} &middot; {formatINR(form.loanAmount || 0)} ({form.loanTerm}m) &middot; Coll: {formatINR(form.collateralValue)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div style={{ marginTop: 26, paddingTop: 18, borderTop: '1px solid var(--cw-border)', display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <Button
              variant="secondary"
              disabled={step === 0 || submitting}
              onClick={() => { setStepError(''); setStep((s) => Math.max(0, s - 1)) }}
            >
              <ArrowLeft size={15} /> Previous
            </Button>

            {step < STEPS.length - 1 ? (
              <Button onClick={handleNext}>
                Continue <ArrowRight size={15} />
              </Button>
            ) : (
              <Button id="apply-submit" type="submit" loading={submitting}>
                {submitting ? 'Submitting Application...' : 'Submit Application'}
              </Button>
            )}
          </div>
        </form>

        {/* Live Affordability Preview Panel */}
        <aside className="cw-card" aria-label="Live affordability preview" style={{ position: 'sticky', top: 88 }}>
          <div className="cw-row-between" style={{ marginBottom: 14 }}>
            <span className="cw-badge cw-badge-neutral">
              <Calculator size={13} /> Live Affordability Preview
            </span>
            <span className="cw-mono cw-field-hint">10.5% APR ref</span>
          </div>
          <h2 className="cw-card-title" style={{ fontSize: '1.1rem' }}>Debt-to-Income &amp; EMI</h2>

          <div className="cw-stack" style={{ gap: 14, marginTop: 16 }}>
            <div className="cw-kv-grid" style={{ gridTemplateColumns: '1fr' }}>
              <div className="cw-kv-item">
                <span className="cw-kv-label">Combined Monthly Income</span>
                <span className="cw-kv-value" style={{ fontSize: '1.25rem' }}>{formatINR(combinedIncome)}/mo</span>
              </div>
              <div className="cw-kv-item">
                <span className="cw-kv-label">Estimated Monthly EMI</span>
                <span className="cw-kv-value" style={{ fontSize: '1.25rem', color: 'var(--cw-primary)' }}>{formatINR(estimatedEmi)}/mo</span>
              </div>
              <div className="cw-kv-item">
                <span className="cw-kv-label">Est. Total Repayment ({Number(form.loanTerm || 0)} mo)</span>
                <span className="cw-kv-value" style={{ fontSize: '0.96rem' }}>
                  {estimatedEmi > 0 ? formatINR(estimatedEmi * Math.max(Number(form.loanTerm || 1), 1)) : '—'}
                </span>
              </div>
              <div className="cw-kv-item">
                <span className="cw-kv-label">Remaining Monthly Cushion</span>
                <span className="cw-kv-value" style={{ fontSize: '0.96rem', color: combinedIncome > 0 ? 'var(--cw-success)' : 'var(--cw-text-muted)' }}>
                  {combinedIncome > 0 ? `${formatINR(disposableAfterEmi)}/mo` : '—'}
                </span>
              </div>
            </div>
            <div className="cw-card-muted">
              <div className="cw-row-between" style={{ marginBottom: 8 }}>
                <span className="cw-field-hint">Projected DTI Ratio</span>
                <strong className="cw-tabular" style={{ color: 'var(--cw-heading)' }}>
                  {dtiPreview !== null ? formatPercent(dtiPreview) : '—'}
                </strong>
              </div>
              <div className="cw-dti-gauge">
                <div
                  className="cw-dti-fill"
                  style={{ width: `${Math.min(100, (dtiPreview || 0) * 100)}%`, background: dtiColor }}
                />
                <span className="cw-dti-benchmark" title="35% DTI target benchmark" aria-hidden="true" />
              </div>
              <p className="cw-field-hint" style={{ marginTop: 8 }}>
                Underwriters target &le; 35% DTI for optimal repayment capacity.
              </p>
            </div>

            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: '0.78rem', color: 'var(--cw-text-muted)' }}>
              <CheckCircle2 size={15} style={{ color: 'var(--cw-success-solid)', flexShrink: 0, marginTop: 2 }} />
              <span>Submission generates a unique idempotency key to prevent duplicate loan records.</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
