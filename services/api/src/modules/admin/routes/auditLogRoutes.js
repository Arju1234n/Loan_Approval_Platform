const express = require('express');
const { query } = require('express-validator');
const { protect, adminOnly } = require('../../../middleware/auth');
const validate = require('../../../middleware/validate');
const { auditLogs } = require('../controller/adminController');

const router = express.Router();

// Audit logs are strictly read-only and restricted to administrators.
router.use(protect, adminOnly);

router.get(
  '/',
  [
    query('targetId').optional().isMongoId().withMessage('Valid targetId is required.'),
    query('adminId').optional().isMongoId().withMessage('Valid adminId is required.'),
    query('action').optional().trim().isLength({ max: 60 }),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 200 }).toInt(),
  ],
  validate,
  auditLogs,
);

module.exports = router;
