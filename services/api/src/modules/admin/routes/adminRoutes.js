const express = require('express');
const { body, param, query } = require('express-validator');
const { protect, adminOnly } = require('../../../middleware/auth');
const validate = require('../../../middleware/validate');
const {
  dashboard,
  applications,
  applicationDetail,
  users,
  userDetail,
  updateUserStatusHandler,
  createAdminHandler,
  auditLogs,
  override,
} = require('../controller/adminController');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/dashboard', dashboard);
router.get('/applications', applications);
router.get(
  '/applications/:id',
  [param('id').isMongoId().withMessage('Valid application id is required.')],
  validate,
  applicationDetail,
);
router.get('/users', users);
router.get(
  '/users/:id',
  [param('id').isMongoId().withMessage('Valid user id is required.')],
  validate,
  userDetail,
);
router.patch(
  '/users/:id/status',
  [
    param('id').isMongoId().withMessage('Valid user id is required.'),
    body('isActive').isBoolean().withMessage('isActive boolean is required.'),
    body('reason').trim().isLength({ min: 5, max: 300 }).withMessage('Mandatory reason (5-300 chars) is required.'),
  ],
  validate,
  updateUserStatusHandler,
);
router.post(
  '/admins',
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Valid name is required.'),
    body('email').isEmail().withMessage('Valid email is required.').normalizeEmail(),
    body('password').isLength({ min: 8, max: 128 }).withMessage('Admin password must be at least 8 characters.'),
  ],
  validate,
  createAdminHandler,
);
router.get(
  '/audit-logs',
  [
    query('targetId').optional().isMongoId().withMessage('Valid targetId is required.'),
    query('adminId').optional().isMongoId().withMessage('Valid adminId is required.'),
    query('page').optional().isInt({ min: 1 }).toInt(),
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
