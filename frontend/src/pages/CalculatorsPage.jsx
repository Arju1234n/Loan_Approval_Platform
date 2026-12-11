import LoanCalculators from '../components/LoanCalculators'

export default function CalculatorsPage() {
  return (
    <div className="cw-stack">
      <div className="cw-page-header">
        <div>
          <p className="cw-page-eyebrow">Financial Planning</p>
          <h1 className="cw-page-title">EMI &amp; Loan Eligibility Calculators</h1>
          <p className="cw-page-sub">
            Model monthly payments and test Debt-to-Income affordability before submitting an application.
          </p>
        </div>
      </div>

      <LoanCalculators compactHeader />
    </div>
  )
}
