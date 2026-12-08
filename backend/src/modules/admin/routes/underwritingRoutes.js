const express = require('express');
const { body, param } = require('express-validator');
const { protect, adminOnly } = require('../../../middleware/auth');
const validate = require('../../../middleware/validate');
const { applications, applicationDetail, override } = require('../controller/adminController');
const { downloadDocument } = require('../../loan/controller/loanController');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/applications', applications);
router.get(
  '/applications/:id',
  [param('id').isMongoId().withMessage('Valid application id is required.')],
  validate,
  applicationDetail,
);
router.patch(
  '/applications/:id/decision',
  [
    param('id').isMongoId().withMessage('Valid application id is required.'),
    body('status')
      .isIn(['approved', 'rejected', 'under_review', 'info_requested'])
      .withMessage('Invalid status.'),
    body('adminNote')
      .trim()
      .notEmpty().withMessage('Mandatory decision reason is required.')
      .isLength({ min: 5, max: 500 }).withMessage('Decision reason must be between 5 and 500 characters.'),
  ],
  validate,
  override,
);
router.get(
  '/applications/:id/documents/:docId',
  [
    param('id').isMongoId().withMessage('Valid application id is required.'),
    param('docId').isMongoId().withMessage('Valid document id is required.'),
  ],
  validate,
  downloadDocument,
);

module.exports = router;
