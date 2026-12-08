export const formatINR = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`

export const formatPercent = (ratio, digits = 1) =>
  `${(Number(ratio || 0) * 100).toFixed(digits)}%`

export const formatDate = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export const formatDateTime = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function calculateDtiPreview({
  income,
  coApplicantIncome = 0,
  monthlyDebtObligations = 0,
  loanAmount = 0,
  loanTerm = 1,
}) {
  const totalIncome = Number(income || 0) + Number(coApplicantIncome || 0)
  if (!Number.isFinite(totalIncome) || totalIncome <= 0) return null
  const term = Math.max(Number(loanTerm || 1), 1)
  const monthlyLoanInstallment = Number(loanAmount || 0) / term
  const totalDebt = Math.max(Number(monthlyDebtObligations || 0), 0) + monthlyLoanInstallment
  return Number(Math.min(1, Math.max(0, totalDebt / totalIncome)).toFixed(4))
}

export function calculateEstimatedEmi({ loanAmount = 0, loanTerm = 12, annualRatePercent = 10.5 }) {
  const principal = Number(loanAmount || 0)
  const months = Math.max(Number(loanTerm || 1), 1)
  if (principal <= 0) return 0
  const monthlyRate = annualRatePercent / 12 / 100
  if (monthlyRate === 0) return Math.round(principal / months)
  const factor = Math.pow(1 + monthlyRate, months)
  return Math.round((principal * monthlyRate * factor) / (factor - 1))
}

export function normalizeApiError(err) {
  if (!err?.response) {
    if (err?.code === 'ECONNABORTED' || err?.message?.includes('timeout')) {
      return 'The server is taking too long to respond. Please try again in a moment.'
    }
    return 'Cannot reach the server. Please check your connection and try again.'
  }
  return (
    err.response.data?.message ||
    err.response.data?.error ||
    err.message ||
    'Something went wrong'
  )
}
