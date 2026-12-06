const express = require('express');
const { param } = require('express-validator');
const router = express.Router();
const {
  applyForLoan,
  getMyApplications,
  getApplication,
  respondToInfoRequest,
  uploadDocument,
  listDocuments,
  downloadDocument,
} = require('../controller/loanController');
const { protect } = require('../../../middleware/auth');
const validate = require('../../../middleware/validate');
const { upload } = require('../../../middleware/upload');
const {
  applyLoanValidation,
  applicationIdValidation,
  respondLoanValidation,
} = require('../validation/loanValidation');

router.use(protect);

// Legacy & v1 application paths
router.post('/apply', applyLoanValidation, validate, applyForLoan);
router.post('/', applyLoanValidation, validate, applyForLoan);
router.get('/my-applications', getMyApplications);
router.get('/', getMyApplications);
router.get('/:id', applicationIdValidation, validate, getApplication);
router.post('/:id/respond', applicationIdValidation, respondLoanValidation, validate, respondToInfoRequest);
router.post('/:id/documents', applicationIdValidation, validate, upload.single('file'), uploadDocument);
router.get('/:id/documents', applicationIdValidation, validate, listDocuments);
router.get(
  '/:id/documents/:docId',
  [...applicationIdValidation, param('docId').isMongoId().withMessage('Valid document id is required.')],
  validate,
  downloadDocument,
);

module.exports = router;
