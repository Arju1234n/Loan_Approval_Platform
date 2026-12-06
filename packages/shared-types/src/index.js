import enums from '../data/enums.json'

export const {
  USER_ROLES,
  APPLICATION_STATUSES,
  ADMIN_DECISION_STATUSES,
  RISK_LEVELS,
  AUDIT_ACTIONS,
  EMPLOYMENT_STATUSES,
  EDUCATION_LEVELS,
  MARITAL_STATUSES,
  GENDERS,
  EMPLOYER_CATEGORIES,
  LOAN_PURPOSES,
  PROPERTY_AREAS,
  DOCUMENT_TYPES,
} = enums

export const STATUS_LABELS = {
  pending: 'Pending Review',
  pending_review: 'Pending Review',
  under_review: 'Under Review',
  info_requested: 'Info Requested',
  approved: 'Approved',
  rejected: 'Rejected',
}

export default enums
