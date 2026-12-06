const User = require('../../auth/model/User');
const LoanApplication = require('../../loan/model/LoanApplication');
const AdminLog = require('../../notification/model/AdminLog');
const { escapeRegex } = require('../../../utils/security');

const listUsers = async ({ search, role, status, page = 1, limit = 100 } = {}) => {
  const query = {};
  if (role) query.role = role;
  if (status === 'active') query.isActive = { $ne: false };
  if (status === 'disabled') query.isActive = false;
  if (search) {
    const safeRegex = new RegExp(escapeRegex(search), 'i');
    query.$or = [{ name: safeRegex }, { email: safeRegex }];
  }

  const safePage = Math.max(Number(page) || 1, 1);
  const safeLimit = Math.min(Math.max(Number(limit) || 100, 1), 500);
  const skip = (safePage - 1) * safeLimit;

  const [users, total] = await Promise.all([
    User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    User.countDocuments(query),
  ]);

  const userIds = users.map((u) => u._id);
  const counts = await LoanApplication.aggregate([
    { $match: { userId: { $in: userIds } } },
    { $group: { _id: '$userId', applicationCount: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [c._id.toString(), c.applicationCount]));

  const enriched = users.map((u) => ({
    ...u,
    applicationCount: countMap.get(u._id.toString()) || 0,
  }));

  return { rows: enriched, total, page: safePage, totalPages: Math.max(Math.ceil(total / safeLimit), 1) };
};

const findUserWithApplications = async (userId) => {
  const user = await User.findById(userId).select('-password').lean();
  if (!user) return null;
  const applications = await LoanApplication.find({ userId }).sort({ createdAt: -1 }).lean();
  return { user, applications };
};

const updateUserStatus = (userId, isActive) =>
  User.findByIdAndUpdate(userId, { isActive }, { returnDocument: 'after' }).select('-password');

const countUsers = () => User.countDocuments();
const countApplications = (filter = {}) => LoanApplication.countDocuments(filter);
const recentUsers = () => User.find().select('-password').sort({ createdAt: -1 }).limit(8);
const recentApplications = () =>
  LoanApplication.find().populate('userId', 'name email').sort({ createdAt: -1 }).limit(8);
const createAdminLog = (payload) => AdminLog.create(payload);

const recentAdminLogs = async ({ targetId, action, adminId, page = 1, limit = 50 } = {}) => {
  const query = {};
  if (targetId) query.targetId = targetId;
  if (action) query.action = action;
  if (adminId) query.adminId = adminId;

  const safePage = Math.max(Number(page) || 1, 1);
  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 200);
  const skip = (safePage - 1) * safeLimit;

  const [rows, total] = await Promise.all([
    AdminLog.find(query)
      .populate('adminId', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit),
    AdminLog.countDocuments(query),
  ]);

  return { rows, total, page: safePage, totalPages: Math.max(Math.ceil(total / safeLimit), 1) };
};

module.exports = {
  listUsers,
  findUserWithApplications,
  updateUserStatus,
  countUsers,
  countApplications,
  recentUsers,
  recentApplications,
  createAdminLog,
  recentAdminLogs,
};
