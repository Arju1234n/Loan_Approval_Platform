const enums = require('../data/enums.json');

const STATUS_LABELS = {
  pending: 'Pending Review',
  pending_review: 'Pending Review',
  under_review: 'Under Review',
  info_requested: 'Info Requested',
  approved: 'Approved',
  rejected: 'Rejected',
};

module.exports = {
  ...enums,
  STATUS_LABELS,
};
