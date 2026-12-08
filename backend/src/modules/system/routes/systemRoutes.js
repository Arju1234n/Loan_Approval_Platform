const express = require('express');
const mongoose = require('mongoose');
const { body } = require('express-validator');
const { protect, adminOnly } = require('../../../middleware/auth');
const validate = require('../../../middleware/validate');
const { getMlHealth, getMlModelInfo } = require('../../../services/mlServiceClient');
const SystemSettings = require('../model/SystemSettings');
const { createAdminLog } = require('../../admin/repository/adminRepository');

const router = express.Router();

router.get('/health', async (_req, res) => {
  const dbMap = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
  const ml = await getMlHealth().catch((err) => ({ status: 'unavailable', error: err.message }));

  res.json({
    success: true,
    data: {
      api: { status: 'healthy', uptimeSeconds: Math.round(process.uptime()) },
      database: { status: dbMap[mongoose.connection.readyState] || 'unknown' },
      mlService: ml,
      timestamp: new Date().toISOString(),
    },
  });
});

router.get('/model-info', protect, async (_req, res, next) => {
  try {
    const info = await getMlModelInfo();
    res.json({ success: true, data: info });
  } catch (err) {
    err.statusCode = 503;
    next(err);
  }
});

router.get('/settings', protect, adminOnly, async (_req, res, next) => {
  try {
    let settings = await SystemSettings.findOne({ key: 'platform_settings' }).lean();
    if (!settings) {
      settings = await SystemSettings.create({ key: 'platform_settings' });
    }
    const rolesMatrix = [
      { role: 'user', label: 'Customer', permissions: ['apply_loan', 'view_own_applications', 'upload_own_documents', 'update_own_profile'] },
      { role: 'admin', label: 'Underwriting Administrator', permissions: ['underwriting_review', 'decision_override', 'view_applicants', 'manage_user_status', 'view_analytics', 'export_analytics', 'view_audit_logs', 'manage_system_settings'] },
    ];
    res.json({ success: true, data: { settings, rolesMatrix } });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/settings',
  protect,
  adminOnly,
  [
    body('emailNotificationsEnabled').optional().isBoolean(),
    body('inAppNotificationsEnabled').optional().isBoolean(),
    body('manualReviewThresholdAmount').optional().isFloat({ min: 0 }).toFloat(),
    body('maintenanceBanner').optional().trim().isLength({ max: 200 }),
  ],
  validate,
  async (req, res, next) => {
    try {
      const updates = { updatedBy: req.user._id };
      if (req.body.emailNotificationsEnabled !== undefined) {
        updates.emailNotificationsEnabled = req.body.emailNotificationsEnabled;
      }
      if (req.body.inAppNotificationsEnabled !== undefined) {
        updates.inAppNotificationsEnabled = req.body.inAppNotificationsEnabled;
      }
      if (req.body.manualReviewThresholdAmount !== undefined) {
        updates.manualReviewThresholdAmount = req.body.manualReviewThresholdAmount;
      }
      if (req.body.maintenanceBanner !== undefined) {
        updates.maintenanceBanner = req.body.maintenanceBanner;
      }

      const settings = await SystemSettings.findOneAndUpdate(
        { key: 'platform_settings' },
        { $set: updates },
        { upsert: true, returnDocument: 'after' },
      );

      await createAdminLog({
        adminId: req.user._id,
        action: 'SETTINGS_UPDATED',
        target: 'SystemSettings',
        targetId: settings._id,
        details: {
          adminNote: 'Updated platform system settings.',
          updatedFields: Object.keys(updates).filter((k) => k !== 'updatedBy'),
        },
      });

      res.json({ success: true, data: settings });
    } catch (err) {
      next(err);
    }
  },
);

module.exports = router;
