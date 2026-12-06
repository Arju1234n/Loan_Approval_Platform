/**
 * Authoritative server-side Debt-to-Income (DTI) calculator.
 * Never trusts client-provided dtiRatio values.
 *
 * DTI = (verifiedMonthlyDebtObligations + estimatedProposedMonthlyInstallment) / totalMonthlyIncome
 * Bounded cleanly to [0, 1] for downstream credit scoring compatibility.
 */
function calculateAuthoritativeDTI({
  income,
  coApplicantIncome = 0,
  monthlyDebtObligations = 0,
  loanAmount,
  loanTerm,
}) {
  const totalMonthlyIncome = Number(income) + Number(coApplicantIncome || 0);
  if (!Number.isFinite(totalMonthlyIncome) || totalMonthlyIncome <= 0) {
    throw new Error('Total monthly income must be positive to compute DTI.');
  }

  const termMonths = Math.max(Number(loanTerm || 1), 1);
  const proposedMonthlyInstallment = Number(loanAmount) / termMonths;
  const verifiedExistingDebt = Math.max(Number(monthlyDebtObligations || 0), 0);

  const rawDti = (verifiedExistingDebt + proposedMonthlyInstallment) / totalMonthlyIncome;
  return Number(Math.min(1, Math.max(0, rawDti)).toFixed(4));
}

module.exports = { calculateAuthoritativeDTI };
