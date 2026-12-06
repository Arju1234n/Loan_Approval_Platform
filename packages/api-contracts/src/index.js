import contracts from '../data/endpoints.json'

export const { API_V1_PREFIX, ENDPOINTS, CONSTRAINTS } = contracts

export function validateDocumentFile({ name = '', size = 0, type = '' }) {
  const ext = name.includes('.') ? `.${name.split('.').pop().toLowerCase()}` : ''
  if (!CONSTRAINTS.ALLOWED_DOCUMENT_EXTENSIONS.includes(ext)) {
    return 'Unsupported file type. Allowed formats: PDF, PNG, JPG.'
  }
  if (type && !CONSTRAINTS.ALLOWED_DOCUMENT_MIMES.includes(type.toLowerCase())) {
    return 'Invalid file MIME type. Allowed formats: PDF, PNG, JPG.'
  }
  if (size <= 0 || size > CONSTRAINTS.MAX_DOCUMENT_BYTES) {
    return 'Document size must be greater than 0 bytes and at most 5 MB.'
  }
  return null
}

export default contracts
