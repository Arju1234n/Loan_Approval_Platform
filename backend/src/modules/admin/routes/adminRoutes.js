const express = require('express');
const { body, param, query } = require('express-validator');
const { protect, adminOnly } = require('../../../middleware/auth');
const validate = require('../../../middleware/validate');
const { dashboard, applications, users, auditLogs, override } = require('../controller/adminController');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/dashboard', dashboard);
router.get('/applications', applications);
router.get('/users', users);
router.get(
  '/audit-logs',
  [
    query('targetId').optional().isMongoId().withMessage('Valid targetId is required.'),
    query('limit').optional().isInt({ min: 1, max: 200 }).toInt(),
  ],
  validate,
  auditLogs,
);
router.patch(
  '/applications/:id/override',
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

module.exports = router;
