const express = require('express');
const { body } = require('express-validator');
const { protect, customerOnly } = require('../../../middleware/auth');
const validate = require('../../../middleware/validate');
const User = require('../../auth/model/User');
const LoanApplication = require('../../loan/model/LoanApplication');
const { findUserNotifications } = require('../../notification/service/notificationService');

const router = express.Router();

router.use(protect, customerOnly);

router.get('/me', async (req, res, next) => {
  try {
    const applications = await LoanApplication.find({ userId: req.user._id }).select('status loanAmount createdAt');
    res.json({
      success: true,
      data: {
        user: req.user,
        applicationCount: applications.length,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/me',
  [
    body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters.'),
    body('phone').optional().trim().isLength({ max: 25 }).withMessage('Phone number is too long.'),
    body('address').optional().trim().isLength({ max: 240 }).withMessage('Address is too long.'),
  ],
  validate,
  async (req, res, next) => {
    try {
      // Strictly allowlist editable customer fields — never allow role or isActive changes.
      const updates = {};
      if (req.body.name !== undefined) updates.name = req.body.name;
      if (req.body.phone !== undefined) updates.phone = req.body.phone;
      if (req.body.address !== undefined) updates.address = req.body.address;

      const updated = await User.findByIdAndUpdate(req.user._id, updates, {
        returnDocument: 'after',
        runValidators: true,
      }).select('-password');

      res.json({ success: true, user: updated, data: updated });
    } catch (err) {
      next(err);
    }
  },
);

router.get('/me/dashboard', async (req, res, next) => {
  try {
    const [applications, notifications] = await Promise.all([
      LoanApplication.find({ userId: req.user._id }).sort({ createdAt: -1 }).lean(),
      findUserNotifications(req.user._id, 20),
    ]);

    const pendingStatuses = new Set(['pending', 'pending_review', 'under_review', 'info_requested']);
    const stats = {
      total: applications.length,
      pending: applications.filter((a) => pendingStatuses.has(a.status)).length,
      approved: applications.filter((a) => a.status === 'approved').length,
      rejected: applications.filter((a) => a.status === 'rejected').length,
    };

    const statusTimeline = applications.slice(0, 6).map((a) => ({
      id: a._id,
      code: a._id.toString().slice(-8).toUpperCase(),
      loanPurpose: a.loanPurpose,
      loanAmount: a.loanAmount,
      status: a.status,
      updatedAt: a.updatedAt,
      createdAt: a.createdAt,
      adminNote: a.adminNote || null,
    }));

    res.json({
      success: true,
      data: {
        stats,
        recentActivity: applications.slice(0, 5),
        statusTimeline,
        unreadNotifications: notifications.filter((n) => !n.read).length,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/me/notifications', async (req, res, next) => {
  try {
    const notifications = await findUserNotifications(req.user._id, 50);
    const unreadCount = notifications.filter((n) => !n.read).length;
    res.json({ success: true, unreadCount, data: notifications });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
