const contracts = require('../data/endpoints.json');

function validateDocumentMeta({ originalname = '', mimetype = '', size = 0 }) {
  const lower = String(originalname).toLowerCase();
  const ext = lower.includes('.') ? `.${lower.split('.').pop()}` : '';
  if (!contracts.CONSTRAINTS.ALLOWED_DOCUMENT_EXTENSIONS.includes(ext)) {
    return 'Unsupported file extension. Allowed formats: PDF, PNG, JPG.';
  }
  if (!contracts.CONSTRAINTS.ALLOWED_DOCUMENT_MIMES.includes(String(mimetype).toLowerCase())) {
    return 'Unsupported MIME type. Allowed formats: PDF, PNG, JPG.';
  }
  if (!Number.isFinite(size) || size <= 0 || size > contracts.CONSTRAINTS.MAX_DOCUMENT_BYTES) {
    return 'File size must be between 1 byte and 5 MB.';
  }
  return null;
}

module.exports = {
  ...contracts,
  validateDocumentMeta,
};
