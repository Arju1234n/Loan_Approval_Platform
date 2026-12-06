const express = require('express');
const router = express.Router();
const {
  applyForLoan,
  getMyApplications,
  getApplication,
  respondToInfoRequest,
} = require('../controller/loanController');
const { protect } = require('../../../middleware/auth');
const validate = require('../../../middleware/validate');
const {
  applyLoanValidation,
  applicationIdValidation,
  respondLoanValidation,
} = require('../validation/loanValidation');

// All loan routes require authentication
router.use(protect);

router.post('/apply', applyLoanValidation, validate, applyForLoan);
router.get('/my-applications', getMyApplications);
router.get('/:id', applicationIdValidation, validate, getApplication);
router.post('/:id/respond', applicationIdValidation, respondLoanValidation, validate, respondToInfoRequest);

module.exports = router;
