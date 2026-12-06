import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Send, IndianRupee, User, Briefcase, CreditCard, Brain, Calculator } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../../services/api'
import { formatINR } from '../../../utils/format'
import './ApplyPage.css'

const INITIAL = {
  income: '',
  coApplicantIncome: '0',
  employmentStatus: '',
  age: '',
  maritalStatus: '',
  dependents: '0',
  gender: '',
  educationLevel: '',
  employerCategory: '',
  creditScore: '',
  existingLoans: '0',
  monthlyDebtObligations: '0',
  savings: '0',
  collateralValue: '0',
  loanAmount: '',
  loanTerm: '36',
  loanPurpose: '',
  propertyArea: '',
}

function Field({ label, hint, error, children }) {
  return (
    <label className="form-field">
      <span className="form-label">{label}</span>
      {children}
      {error ? <span className="form-hint" style={{ color: 'var(--danger)' }}>{error}</span> : hint && <span className="form-hint">{hint}</span>}
    </label>
  )
}

function SectionHeader({ icon: Icon, title, subtitle }) {
  return (
    <div className="form-section-title">
      <div className="section-icon-wrap"><Icon size={16} /></div>
      <div>
        <span className="section-title-text">{title}</span>
        <span className="section-subtitle">{subtitle}</span>
      </div>
    </div>
  )
}

export default function ApplyPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(INITIAL)
  const [fieldErrors, setFieldErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const set = (key, val) => {
    setForm((prev) => {
      const next = { ...prev, [key]: val }
      if (key === 'employmentStatus' && val === 'Unemployed') {
        next.employerCategory = 'Unemployed'
      }
      if (key === 'existingLoans' && Number(val) === 0) {
        next.monthlyDebtObligations = '0'
      }
      return next
    })
    setFieldErrors((prev) => ({ ...prev, [key]: '' }))
  }

  const onNum = (e) => set(e.target.name, e.target.value)
  const onStr = (e) => set(e.target.name, e.target.value)

  // Informational preview only — the backend recalculates authoritative DTI from verified obligations.
  const estimatedDti = useMemo(() => {
    const totalIncome = Number(form.income || 0) + Number(form.coApplicantIncome || 0)
    if (totalIncome <= 0) return null
    const existingDebt = Number(form.monthlyDebtObligations || 0)
    const loanAmt = Number(form.loanAmount || 0)
    const term = Math.max(Number(form.loanTerm || 1), 1)
    const estimatedProposedMonthlyInstallment = loanAmt > 0 ? loanAmt / term : 0
    const rawRatio = (existingDebt + estimatedProposedMonthlyInstallment) / totalIncome
    return Math.min(1, Math.max(0, Number(rawRatio.toFixed(4))))
  }, [form.income, form.coApplicantIncome, form.monthlyDebtObligations, form.loanAmount, form.loanTerm])

  const validateForm = () => {
    const errs = {}
    const age = Number(form.age)
    const creditScore = Number(form.creditScore)
    const income = Number(form.income)
    const loanAmount = Number(form.loanAmount)
    const loanTerm = Number(form.loanTerm)
    const existingLoans = Number(form.existingLoans || 0)
    const monthlyDebt = Number(form.monthlyDebtObligations || 0)

    if (!age || age < 19 || age > 99) errs.age = 'Age must be between 19 and 99.'
    if (!creditScore || creditScore < 300 || creditScore > 900) errs.creditScore = 'Credit score must be between 300 and 900.'
    if (!income || income <= 0) errs.income = 'Monthly income must be greater than 0.'
    if (!loanAmount || loanAmount <= 0) errs.loanAmount = 'Loan amount must be greater than 0.'
    if (!loanTerm || loanTerm < 1 || loanTerm > 360) errs.loanTerm = 'Loan term must be between 1 and 360 months.'
    if (existingLoans > 0 && monthlyDebt < 0) errs.monthlyDebtObligations = 'Monthly debt obligations cannot be negative.'

    setFieldErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) {
      toast.error('Please review highlighted fields before submitting.')
      return
    }
    setLoading(true)
    try {
      const payload = {
        income: Number(form.income),
        coApplicantIncome: Number(form.coApplicantIncome || 0),
        employmentStatus: form.employmentStatus,
        age: Number(form.age),
        maritalStatus: form.maritalStatus,
        dependents: Number(form.dependents || 0),
        gender: form.gender,
        educationLevel: form.educationLevel,
        employerCategory: form.employerCategory,
        creditScore: Number(form.creditScore),
        existingLoans: Number(form.existingLoans || 0),
        monthlyDebtObligations: Number(form.monthlyDebtObligations || 0),
        // Authoritative DTI is recomputed on backend in Phase 3; send computed estimate for backward compatibility
        dtiRatio: estimatedDti ?? 0.3,
        savings: Number(form.savings || 0),
        collateralValue: Number(form.collateralValue || 0),
        loanAmount: Number(form.loanAmount),
        loanTerm: Number(form.loanTerm),
        loanPurpose: form.loanPurpose,
        propertyArea: form.propertyArea,
      }
      const { data } = await api.post('/loans/apply', payload)
      toast.success('Application submitted for risk assessment and review.')
      navigate(`/result/${data.data._id}`)
    } catch (err) {
      toast.error(err.message || 'Failed to submit loan application.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="apply-page">
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-eyebrow"><Brain size={13} /> Smart Risk Assessment</div>
          <h1>Apply for a Loan</h1>
          <p className="page-subtitle">
            Complete all 18 application attributes and verified debt obligations. Our local Scikit-learn engine generates a risk assessment for underwriting review.
          </p>
        </div>
        <div className="apply-model-info">
          <span className="model-stat" style={{ fontSize: '1.05rem' }}>
            {estimatedDti != null ? `${(estimatedDti * 100).toFixed(1)}%` : '—'}
          </span>
          <span className="model-stat-label">Est. DTI Preview</span>
          <span className="model-stat" style={{ fontSize: '1.05rem' }}>Server</span>
          <span className="model-stat-label">Verified Calc</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="apply-form" noValidate>
        <div className="form-section">
          <SectionHeader icon={User} title="Personal Information" subtitle="Applicant identity & demographic audit fields (sensitive attributes excluded from ML decisions)" />
          <div className="form-grid">
            <Field label="Age" hint="Legal signing age: 19–99" error={fieldErrors.age}>
              <input id="age" type="number" name="age" min="19" max="99" value={form.age} onChange={onNum} required placeholder="28" />
            </Field>
            <Field label="Gender" hint="Recorded for fairness auditing only">
              <select id="gender" name="gender" value={form.gender} onChange={onStr} required>
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </Field>
            <Field label="Marital Status" hint="Recorded for fairness auditing only">
              <select id="maritalStatus" name="maritalStatus" value={form.maritalStatus} onChange={onStr} required>
                <option value="">Select Status</option>
                <option value="Married">Married</option>
                <option value="Single">Single</option>
              </select>
            </Field>
            <Field label="Dependents">
              <input id="dependents" type="number" name="dependents" min="0" max="15" value={form.dependents} onChange={onNum} required placeholder="0" />
            </Field>
            <Field label="Education Level">
              <select id="educationLevel" name="educationLevel" value={form.educationLevel} onChange={onStr} required>
                <option value="">Select Education</option>
                <option value="Graduate">Graduate</option>
                <option value="Not Graduate">Not Graduate</option>
              </select>
            </Field>
            <Field label="Property Area">
              <select id="propertyArea" name="propertyArea" value={form.propertyArea} onChange={onStr} required>
                <option value="">Select Area</option>
                <option value="Urban">Urban</option>
                <option value="Semiurban">Semiurban</option>
                <option value="Rural">Rural</option>
              </select>
            </Field>
          </div>
        </div>

        <div className="form-section">
          <SectionHeader icon={Briefcase} title="Employment & Income" subtitle="Verified monthly earnings and asset buffers" />
          <div className="form-grid">
            <Field label="Employment Status">
              <select id="employmentStatus" name="employmentStatus" value={form.employmentStatus} onChange={onStr} required>
                <option value="">Select Status</option>
                <option value="Salaried">Salaried</option>
                <option value="Self-employed">Self-employed</option>
                <option value="Contract">Contract</option>
                <option value="Unemployed">Unemployed</option>
              </select>
            </Field>
            <Field label="Employer Category" hint={form.employmentStatus === 'Unemployed' ? 'Automatically aligned to Unemployed' : undefined}>
              <select
                id="employerCategory"
                name="employerCategory"
                value={form.employerCategory}
                onChange={onStr}
                required
                disabled={form.employmentStatus === 'Unemployed'}
              >
                <option value="">Select Category</option>
                <option value="Private">Private</option>
                <option value="Government">Government</option>
                <option value="MNC">MNC</option>
                <option value="Business">Business</option>
                <option value="Unemployed">Unemployed</option>
              </select>
            </Field>
            <Field label="Applicant Monthly Income (₹)" error={fieldErrors.income}>
              <div className="input-prefix-wrap">
                <span className="input-prefix">₹</span>
                <input id="income" type="number" name="income" min="1" value={form.income} onChange={onNum} required placeholder="50000" />
              </div>
            </Field>
            <Field label="Co-Applicant Monthly Income (₹)">
              <div className="input-prefix-wrap">
                <span className="input-prefix">₹</span>
                <input id="coApplicantIncome" type="number" name="coApplicantIncome" min="0" value={form.coApplicantIncome} onChange={onNum} placeholder="0" />
              </div>
            </Field>
            <Field label="Savings (₹)">
              <div className="input-prefix-wrap">
                <span className="input-prefix">₹</span>
                <input id="savings" type="number" name="savings" min="0" value={form.savings} onChange={onNum} placeholder="100000" />
              </div>
            </Field>
            <Field label="Collateral Value (₹)">
              <div className="input-prefix-wrap">
                <span className="input-prefix">₹</span>
                <input id="collateralValue" type="number" name="collateralValue" min="0" value={form.collateralValue} onChange={onNum} placeholder="0" />
              </div>
            </Field>
          </div>
        </div>

        <div className="form-section">
          <SectionHeader icon={CreditCard} title="Credit & Debt Obligations" subtitle="Used by backend to compute verified Debt-to-Income ratio" />
          <div className="form-grid">
            <Field label="Credit Score" hint="Range: 300–900" error={fieldErrors.creditScore}>
              <input id="creditScore" type="number" name="creditScore" min="300" max="900" value={form.creditScore} onChange={onNum} required placeholder="740" />
            </Field>
            <Field label="Existing Loans Count">
              <input id="existingLoans" type="number" name="existingLoans" min="0" max="50" value={form.existingLoans} onChange={onNum} placeholder="0" />
            </Field>
            <Field
              label="Monthly Debt Obligations (₹/mo)"
              hint={Number(form.existingLoans) > 0 ? 'Total monthly EMIs/debt payments on existing obligations' : 'Optional when Existing Loans is 0'}
              error={fieldErrors.monthlyDebtObligations}
            >
              <div className="input-prefix-wrap">
                <span className="input-prefix">₹</span>
                <input
                  id="monthlyDebtObligations"
                  type="number"
                  name="monthlyDebtObligations"
                  min="0"
                  value={form.monthlyDebtObligations}
                  onChange={onNum}
                  required={Number(form.existingLoans) > 0}
                  placeholder="0"
                />
              </div>
            </Field>
          </div>

          <div style={{
            marginTop: 14,
            padding: '10px 14px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--surface-2)',
            border: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: '0.82rem',
            color: 'var(--text-muted)',
          }}>
            <Calculator size={15} color="var(--brand-light)" />
            <span>
              Estimated DTI Preview:{' '}
              <strong style={{ color: 'var(--heading)' }}>
                {estimatedDti != null ? `${(estimatedDti * 100).toFixed(1)}%` : 'Enter income & loan details'}
              </strong>
              {' '}· Combined Monthly Income: <strong style={{ color: 'var(--heading)' }}>{formatINR(Number(form.income || 0) + Number(form.coApplicantIncome || 0))}</strong>
            </span>
          </div>
        </div>

        <div className="form-section">
          <SectionHeader icon={IndianRupee} title="Loan Request Details" subtitle="Requested principal, repayment duration, and purpose" />
          <div className="form-grid">
            <Field label="Loan Amount (₹)" error={fieldErrors.loanAmount}>
              <div className="input-prefix-wrap">
                <span className="input-prefix">₹</span>
                <input id="loanAmount" type="number" name="loanAmount" min="1" value={form.loanAmount} onChange={onNum} required placeholder="500000" />
              </div>
            </Field>
            <Field label="Loan Term (months)" hint="1–360 months" error={fieldErrors.loanTerm}>
              <input id="loanTerm" type="number" name="loanTerm" min="1" max="360" value={form.loanTerm} onChange={onNum} required placeholder="36" />
            </Field>
            <Field label="Loan Purpose">
              <select id="loanPurpose" name="loanPurpose" value={form.loanPurpose} onChange={onStr} required>
                <option value="">Select Purpose</option>
                <option value="Home">Home</option>
                <option value="Car">Car</option>
                <option value="Education">Education</option>
                <option value="Business">Business</option>
                <option value="Personal">Personal</option>
              </select>
            </Field>
          </div>
        </div>

        <div className="form-footer">
          <button id="apply-submit" type="submit" className="submit-btn" disabled={loading}>
            {loading
              ? <><span className="btn-spinner" /> Submitting Application...</>
              : <><Send size={15} /> Submit Application</>}
          </button>
          <p className="form-note">
            DTI is verified server-side. ML risk scores support underwriting review and are not automatic loan approvals.
          </p>
        </div>
      </form>
    </div>
  )
}
