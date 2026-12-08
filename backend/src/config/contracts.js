const ENDPOINTS = {
  AUTH: {
    REGISTER: '/api/v1/auth/register',
    LOGIN: '/api/v1/auth/login',
    ADMIN_LOGIN: '/api/v1/auth/admin/login',
    FORGOT_PASSWORD: '/api/v1/auth/forgot-password',
    RESET_PASSWORD: '/api/v1/auth/reset-password',
    ME: '/api/v1/auth/me',
    LOGOUT: '/api/v1/auth/logout',
  },
  CUSTOMERS: {
    PROFILE: '/api/v1/customers/me',
    DASHBOARD: '/api/v1/customers/me/dashboard',
    NOTIFICATIONS: '/api/v1/customers/me/notifications',
  },
  LOANS: {
    APPLY: '/api/v1/loans/apply',
    MY_APPLICATIONS: '/api/v1/loans/my-applications',
  },
  APPLICATIONS: {
    LIST_MINE: '/api/v1/applications',
    CREATE: '/api/v1/applications',
    DETAIL: '/api/v1/applications/:id',
    RESPOND: '/api/v1/applications/:id/respond',
    DOCUMENTS: '/api/v1/applications/:id/documents',
  },
  ADMIN: {
    DASHBOARD: '/api/v1/admin/dashboard',
    USERS: '/api/v1/admin/users',
    APPLICANT_DETAIL: '/api/v1/admin/users/:id',
    UPDATE_USER_STATUS: '/api/v1/admin/users/:id/status',
    CREATE_ADMIN: '/api/v1/admin/admins',
  },
  UNDERWRITING: {
    LIST: '/api/v1/underwriting/applications',
    DETAIL: '/api/v1/underwriting/applications/:id',
    DECISION: '/api/v1/underwriting/applications/:id/decision',
    DOCUMENT_DOWNLOAD: '/api/v1/underwriting/applications/:id/documents/:docId',
  },
  ANALYTICS: {
    OVERVIEW: '/api/v1/analytics',
    EXPORT: '/api/v1/analytics/export',
    MODEL_INFO: '/api/v1/analytics/model-info',
  },
  AUDIT_LOGS: {
    LIST: '/api/v1/audit-logs',
  },
  NOTIFICATIONS: {
    MY: '/api/v1/notifications/my',
    READ_ONE: '/api/v1/notifications/:id/read',
    READ_ALL: '/api/v1/notifications/read-all',
    EMAIL_LOGS: '/api/v1/notifications/email-logs',
  },
  SYSTEM: {
    HEALTH: '/api/v1/system/health',
    SETTINGS: '/api/v1/system/settings',
    MODEL_INFO: '/api/v1/system/model-info',
  },
};

const CONSTRAINTS = {
  MIN_DECISION_REASON_LENGTH: 5,
  MAX_DECISION_REASON_LENGTH: 500,
  MAX_DOCUMENT_BYTES: 5 * 1024 * 1024,
  ALLOWED_DOCUMENT_MIMES: ['application/pdf', 'image/png', 'image/jpeg'],
  ALLOWED_DOCUMENT_EXTENSIONS: ['.pdf', '.png', '.jpg', '.jpeg'],
};

function validateDocumentMeta({ originalname = '', mimetype = '', size = 0 }) {
  const lower = String(originalname).toLowerCase();
  const ext = lower.includes('.') ? `.${lower.split('.').pop()}` : '';
  if (!CONSTRAINTS.ALLOWED_DOCUMENT_EXTENSIONS.includes(ext)) {
    return 'Unsupported file extension. Allowed formats: PDF, PNG, JPG.';
  }
  if (!CONSTRAINTS.ALLOWED_DOCUMENT_MIMES.includes(String(mimetype).toLowerCase())) {
    return 'Unsupported MIME type. Allowed formats: PDF, PNG, JPG.';
  }
  if (!Number.isFinite(size) || size <= 0 || size > CONSTRAINTS.MAX_DOCUMENT_BYTES) {
    return 'File size must be between 1 byte and 5 MB.';
  }
  return null;
}

module.exports = { ENDPOINTS, CONSTRAINTS, validateDocumentMeta };
