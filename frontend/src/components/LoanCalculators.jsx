import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Calculator, ShieldCheck, ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react'
import { formatINR, formatPercent, calculateEstimatedEmi, calculateDtiPreview } from '../shared/utils'
import { useAuth } from '../hooks/useAuth'

export default function LoanCalculators({ compactHeader = false }) {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('emi')

  // EMI Calculator State
  const [emiAmount, setEmiAmount] = useState(500000)
  const [emiTerm, setEmiTerm] = useState(36)
  const [emiRate, setEmiRate] = useState(10.5)

  // Eligibility Calculator State
  const [monthlyIncome, setMonthlyIncome] = useState(85000)
  const [coIncome, setCoIncome] = useState(0)
  const [existingDebt, setExistingDebt] = useState(6000)
  const [creditScore, setCreditScore] = useState(740)
  const [desiredAmount, setDesiredAmount] = useState(500000)
  const [desiredTerm, setDesiredTerm] = useState(36)

  const monthlyEmi = calculateEstimatedEmi({
    loanAmount: emiAmount,
    loanTerm: emiTerm,
    annualRatePercent: emiRate,
  })
  const totalPayment = monthlyEmi * emiTerm
  const totalInterest = Math.max(0, totalPayment - emiAmount)
  const principalPct = totalPayment > 0 ? Math.round((emiAmount / totalPayment) * 100) : 100

  // Eligibility estimation (clean client guidance matching <= 35% server DTI target)
  const totalMonthlyIncome = Number(monthlyIncome || 0) + Number(coIncome || 0)
  const desiredEmi = calculateEstimatedEmi({ loanAmount: desiredAmount, loanTerm: desiredTerm, annualRatePercent: 10.5 })
  const projectedDti = calculateDtiPreview({
    income: monthlyIncome,
    coApplicantIncome: coIncome,
    monthlyDebtObligations: existingDebt,
    loanAmount: desiredAmount,
    loanTerm: desiredTerm,
  })

  // Indicative safe monthly installment budget based on 35% DTI target
  const safeMonthlyBudget = Math.max(0, Math.round(totalMonthlyIncome * 0.35 - Number(existingDebt || 0)))
  const rateMonthly = 10.5 / 12 / 100
  const factor = Math.pow(1 + rateMonthly, desiredTerm)
  const indicativeCapacity = safeMonthlyBudget > 0 && rateMonthly > 0
    ? Math.round((safeMonthlyBudget * (factor - 1)) / (rateMonthly * factor))
    : 0

  const scoreOk = creditScore >= 650
  const dtiOk = projectedDti !== null && projectedDti <= 0.35
  const standing =
    totalMonthlyIncome <= 0
      ? { label: 'Enter monthly income', cls: 'cw-badge-neutral' }
      : (creditScore >= 740 && dtiOk)
        ? { label: 'Strong Eligibility Profile', cls: 'cw-badge-success' }
        : (scoreOk && projectedDti <= 0.45)
          ? { label: 'Standard Review Range', cls: 'cw-badge-info' }
          : { label: 'Tight Affordability Margin', cls: 'cw-badge-warn' }

  return (
    <div className="cw-card cw-card-lg" style={{ padding: compactHeader ? 22 : 28 }}>
      <div className="cw-row-between" style={{ paddingBottom: 18, borderBottom: '1px solid var(--cw-border-subtle)', marginBottom: 22 }}>
        <div>
          <p className="cw-page-eyebrow" style={{ marginBottom: 4 }}>Interactive Planning Tools</p>
          <h2 className="cw-card-title" style={{ fontSize: '1.18rem' }}>EMI &amp; Loan Eligibility Calculator</h2>
          <p className="cw-card-sub">Estimate monthly repayments and check how your Debt-to-Income ratio aligns with CreditWise benchmarks.</p>
        </div>

        <div className="cw-tabs" role="tablist" aria-label="Calculator mode">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'emi'}
            className={`cw-tab${activeTab === 'emi' ? ' active' : ''}`}
            onClick={() => setActiveTab('emi')}
          >
            <Calculator size={14} /> EMI Calculator
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'eligibility'}
            className={`cw-tab${activeTab === 'eligibility' ? ' active' : ''}`}
            onClick={() => setActiveTab('eligibility')}
          >
            <ShieldCheck size={14} /> Loan Eligibility
          </button>
        </div>
      </div>

      {activeTab === 'emi' ? (
        <div className="cw-grid-2" style={{ gap: 28, alignItems: 'start' }}>
          <div className="cw-stack" style={{ gap: 18 }}>
            <div>
              <div className="cw-row-between" style={{ marginBottom: 6 }}>
                <label htmlFor="calc-emi-amount" className="cw-label" style={{ margin: 0 }}>Loan Principal</label>
                <strong className="cw-tabular" style={{ color: 'var(--cw-heading)' }}>{formatINR(emiAmount)}</strong>
              </div>
              <input
                id="calc-emi-amount"
                type="range"
                min="50000"
                max="5000000"
                step="25000"
                value={emiAmount}
                onChange={(e) => setEmiAmount(Number(e.target.value))}
                className="cw-range"
              />
              <div className="cw-row-between cw-field-hint" style={{ marginTop: 4 }}>
                <span>₹50,000</span>
                <span>₹50,00,000</span>
              </div>
            </div>

            <div>
              <div className="cw-row-between" style={{ marginBottom: 6 }}>
                <label htmlFor="calc-emi-term" className="cw-label" style={{ margin: 0 }}>Repayment Term (Months)</label>
                <strong className="cw-tabular" style={{ color: 'var(--cw-heading)' }}>{emiTerm} months</strong>
              </div>
              <input
                id="calc-emi-term"
                type="range"
                min="6"
                max="240"
                step="6"
                value={emiTerm}
                onChange={(e) => setEmiTerm(Number(e.target.value))}
                className="cw-range"
              />
              <div className="cw-row-between cw-field-hint" style={{ marginTop: 4 }}>
                <span>6 months</span>
                <span>240 months (20 yrs)</span>
              </div>
            </div>

            <div>
              <div className="cw-row-between" style={{ marginBottom: 6 }}>
                <label htmlFor="calc-emi-rate" className="cw-label" style={{ margin: 0 }}>Indicative Annual Interest Rate</label>
                <strong className="cw-tabular" style={{ color: 'var(--cw-heading)' }}>{emiRate.toFixed(1)}% APR</strong>
              </div>
              <input
                id="calc-emi-rate"
                type="range"
                min="7.5"
                max="20"
                step="0.25"
                value={emiRate}
                onChange={(e) => setEmiRate(Number(e.target.value))}
                className="cw-range"
              />
              <div className="cw-row-between cw-field-hint" style={{ marginTop: 4 }}>
                <span>7.5% APR</span>
                <span>20.0% APR</span>
              </div>
            </div>
          </div>

          <div className="cw-stack" style={{ gap: 16 }}>
            <div className="cw-kv-grid">
              <div className="cw-kv-item" style={{ gridColumn: '1 / -1' }}>
                <span className="cw-kv-label">Estimated Monthly Installment (EMI)</span>
                <span className="cw-kv-value" style={{ fontSize: '1.65rem', color: 'var(--cw-primary)' }}>
                  {formatINR(monthlyEmi)} / mo
                </span>
              </div>
              <div className="cw-kv-item">
                <span className="cw-kv-label">Principal Amount</span>
                <span className="cw-kv-value">{formatINR(emiAmount)}</span>
              </div>
              <div className="cw-kv-item">
                <span className="cw-kv-label">Total Interest Payable</span>
                <span className="cw-kv-value">{formatINR(totalInterest)}</span>
              </div>
              <div className="cw-kv-item" style={{ gridColumn: '1 / -1' }}>
                <span className="cw-kv-label">Total Repayment ({emiTerm} installments)</span>
                <span className="cw-kv-value">{formatINR(totalPayment)}</span>
              </div>
            </div>

            <div>
              <div className="cw-row-between cw-field-hint" style={{ marginBottom: 6 }}>
                <span>Principal ({principalPct}%)</span>
                <span>Interest ({100 - principalPct}%)</span>
              </div>
              <div className="cw-meter-track" style={{ height: 8 }} aria-hidden="true">
                <div style={{ width: `${principalPct}%`, height: '100%', background: 'var(--cw-primary)', transition: 'width 0.2s ease' }} />
              </div>
            </div>

            <div className="cw-row-between">
              <span className="cw-field-hint">Indicative schedule estimate prior to underwriting.</span>
              <Link to={user ? '/apply' : '/register'} className="cw-btn cw-btn-primary cw-btn-sm">
                Apply With These Terms <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="cw-grid-2" style={{ gap: 28, alignItems: 'start' }}>
          <div className="cw-grid-2" style={{ gap: 14 }}>
            <div className="cw-field">
              <label htmlFor="elig-income" className="cw-label">Monthly Income (₹)</label>
              <input
                id="elig-income"
                type="number"
                min="0"
                className="cw-input"
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(Math.max(0, Number(e.target.value)))}
              />
            </div>
            <div className="cw-field">
              <label htmlFor="elig-co-income" className="cw-label">Co-Applicant Income (₹)</label>
              <input
                id="elig-co-income"
                type="number"
                min="0"
                className="cw-input"
                value={coIncome}
                onChange={(e) => setCoIncome(Math.max(0, Number(e.target.value)))}
              />
            </div>
            <div className="cw-field">
              <label htmlFor="elig-debt" className="cw-label">Existing Monthly Debt (₹)</label>
              <input
                id="elig-debt"
                type="number"
                min="0"
                className="cw-input"
                value={existingDebt}
                onChange={(e) => setExistingDebt(Math.max(0, Number(e.target.value)))}
              />
            </div>
            <div className="cw-field">
              <label htmlFor="elig-score" className="cw-label">Credit Score (300–900)</label>
              <input
                id="elig-score"
                type="number"
                min="300"
                max="900"
                className="cw-input"
                value={creditScore}
                onChange={(e) => setCreditScore(Math.min(900, Math.max(300, Number(e.target.value) || 300)))}
              />
            </div>
            <div className="cw-field">
              <label htmlFor="elig-amount" className="cw-label">Desired Loan Amount (₹)</label>
              <input
                id="elig-amount"
                type="number"
                min="1000"
                className="cw-input"
                value={desiredAmount}
                onChange={(e) => setDesiredAmount(Math.max(0, Number(e.target.value)))}
              />
            </div>
            <div className="cw-field">
              <label htmlFor="elig-term" className="cw-label">Desired Term (Months)</label>
              <input
                id="elig-term"
                type="number"
                min="1"
                max="360"
                className="cw-input"
                value={desiredTerm}
                onChange={(e) => setDesiredTerm(Math.min(360, Math.max(1, Number(e.target.value) || 1)))}
              />
            </div>
          </div>

          <div className="cw-stack" style={{ gap: 16 }}>
            <div className="cw-row-between">
              <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--cw-heading)' }}>Eligibility Indicator</span>
              <span className={`cw-badge ${standing.cls}`}>
                <span className="cw-badge-dot" aria-hidden="true" />
                {standing.label}
              </span>
            </div>

            <div className="cw-kv-grid">
              <div className="cw-kv-item">
                <span className="cw-kv-label">Projected DTI Ratio</span>
                <span className="cw-kv-value" style={{ color: dtiOk ? 'var(--cw-success)' : 'var(--cw-warn)' }}>
                  {projectedDti !== null ? formatPercent(projectedDti) : '—'}
                </span>
              </div>
              <div className="cw-kv-item">
                <span className="cw-kv-label">Est. Monthly EMI</span>
                <span className="cw-kv-value">{formatINR(desiredEmi)}/mo</span>
              </div>
              <div className="cw-kv-item" style={{ gridColumn: '1 / -1' }}>
                <span className="cw-kv-label">Estimated Capacity (≤ 35% DTI Benchmark)</span>
                <span className="cw-kv-value" style={{ fontSize: '1.25rem', color: 'var(--cw-primary)' }}>
                  Up to {formatINR(indicativeCapacity)}
                </span>
              </div>
            </div>

            <div>
              <div className="cw-row-between cw-field-hint" style={{ marginBottom: 6 }}>
                <span>Debt-to-Income Load</span>
                <span>Target: ≤ 35.0%</span>
              </div>
              <div className="cw-dti-gauge">
                <div
                  className="cw-dti-fill"
                  style={{
                    width: `${Math.min(100, (projectedDti || 0) * 100)}%`,
                    background: dtiOk ? 'var(--cw-success-solid)' : 'var(--cw-warn-solid)',
                  }}
                />
                <span className="cw-dti-benchmark" title="35% DTI target benchmark" aria-hidden="true" />
              </div>
            </div>

            <div className={`cw-alert ${dtiOk && scoreOk ? 'cw-alert-success' : 'cw-alert-info'}`}>
              {dtiOk && scoreOk ? <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 2 }} /> : <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />}
              <span style={{ fontSize: '0.82rem' }}>
                {dtiOk && scoreOk
                  ? 'Your income, credit standing, and debt ratio align well with CreditWise affordability standards.'
                  : 'Lower monthly obligations, a longer term, or a co-applicant can strengthen your Debt-to-Income ratio before applying.'}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Link to={user ? '/apply' : '/register'} className="cw-btn cw-btn-primary cw-btn-sm">
                Start Loan Application <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
