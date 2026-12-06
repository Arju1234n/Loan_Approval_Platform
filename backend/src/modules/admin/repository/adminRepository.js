const User = require('../../auth/model/User');
const LoanApplication = require('../../loan/model/LoanApplication');
const AdminLog = require('../../notification/model/AdminLog');
const { escapeRegex } = require('../../../utils/security');

const listUsers = ({ search, limit = 100 } = {}) => {
  const query = search
    ? (() => {
        const safeRegex = new RegExp(escapeRegex(search), 'i');
        return { $or: [{ name: safeRegex }, { email: safeRegex }] };
      })()
    : {};

  return User.find(query)
    .select('-password')
    .sort({ createdAt: -1 })
    .limit(Math.min(Number(limit) || 100, 500));
};

const countUsers = () => User.countDocuments();
const countApplications = (filter = {}) => LoanApplication.countDocuments(filter);
const recentUsers = () => User.find().select('-password').sort({ createdAt: -1 }).limit(8);
const recentApplications = () =>
  LoanApplication.find().populate('userId', 'name email').sort({ createdAt: -1 }).limit(8);
const createAdminLog = (payload) => AdminLog.create(payload);
const recentAdminLogs = ({ targetId, limit = 50 } = {}) => {
  const query = targetId ? { targetId } : {};
  return AdminLog.find(query)
    .populate('adminId', 'name email')
    .sort({ createdAt: -1 })
    .limit(Math.min(Number(limit) || 50, 200));
};

module.exports = {
  listUsers,
  countUsers,
  countApplications,
  recentUsers,
  recentApplications,
  createAdminLog,
  recentAdminLogs,
};
