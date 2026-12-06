const express = require('express');
const { param } = require('express-validator');
const { protect, adminOnly } = require('../../../middleware/auth');
const validate = require('../../../middleware/validate');
const {
  listEmailLogs,
  getMyNotifications,
  readNotification,
  readAllNotifications,
} = require('../controller/notificationController');

const router = express.Router();

router.use(protect);

router.get('/my', getMyNotifications);
router.patch('/read-all', readAllNotifications);
router.patch(
  '/:id/read',
  [param('id').isMongoId().withMessage('Valid notification id is required.')],
  validate,
  readNotification,
);

router.get('/email-logs', adminOnly, listEmailLogs);

module.exports = router;
