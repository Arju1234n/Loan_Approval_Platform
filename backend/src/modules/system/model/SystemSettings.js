const mongoose = require('mongoose');

const systemSettingsSchema = new mongoose.Schema({
  key: { type: String, unique: true, default: 'platform_settings' },
  emailNotificationsEnabled: { type: Boolean, default: true },
  inAppNotificationsEnabled: { type: Boolean, default: true },
  manualReviewThresholdAmount: { type: Number, default: 250000 },
  maintenanceBanner: { type: String, default: '' },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('SystemSettings', systemSettingsSchema);
