const AppError = require('../../../utils/AppError');
const User = require('../../auth/model/User');
const LoanApplication = require('../../loan/model/LoanApplication');
const {
  listApplications,
  updateApplication,
  findRawApplicationById,
  findPredictionByApplicationId,
} = require('../../loan/repository/loanRepository');
const {
  listUsers,
  findUserWithApplications,
  updateUserStatus,
  countUsers,
  countApplications,
  recentUsers,
  recentApplications,
  createAdminLog,
  recentAdminLogs,
} = require('../repository/adminRepository');
const { createNotification } = require('../../notification/service/notificationService');
const { sendLoanEmail } = require('../../../utils/email');

const getDashboard = async () => {
  const [
    totalUsers,
    totalApplications,
    pending,
    approved,
    rejected,
    applications,
    users,
    decisionsResult,
    riskDistribution,
    monthlyVolume,
  ] = await Promise.all([
    countUsers(),
    countApplications(),
    countApplications({ status: { $in: ['pending', 'pending_review', 'under_review', 'info_requested'] } }),
    countApplications({ status: 'approved' }),
    countApplications({ status: 'rejected' }),
    recentApplications(),
    recentUsers(),
    recentAdminLogs({ limit: 20 }),
    LoanApplication.aggregate([
      { $group: { _id: { $ifNull: ['$riskLevel', 'Pending Assessment'] }, count: { $sum: 1 } } },
    ]),
    LoanApplication.aggregate([
      {
        $group: {
          _id: { month: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, status: '$status' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.month': 1 } },
    ]),
  ]);

  const approvalRate = totalApplications ? Math.round((approved / totalApplications) * 100) : 0;

  return {
    cards: { totalUsers, totalApplications, pending, approved, rejected, approvalRate },
    recentApplications: applications,
    recentUsers: users,
    recentDecisions: decisionsResult.rows,
    riskDistribution: riskDistribution.map((r) => ({ riskLevel: String(r._id), count: r.count })),
    monthlyVolume: monthlyVolume.map((m) => ({ month: m._id.month, status: m._id.status, count: m.count })),
  };
};

const getApplications = (query) => listApplications(query);

const getApplicationDetailForAdmin = async (applicationId) => {
  const application = await findRawApplicationById(applicationId);
  if (!application) {
    throw new AppError('Application not found.', 404, 'NOT_FOUND');
  }
  const [predictionResult, auditResult] = await Promise.all([
    findPredictionByApplicationId(applicationId),
    recentAdminLogs({ targetId: applicationId, limit: 100 }),
  ]);
  return {
    application,
    predictionResult,
    decisionHistory: auditResult.rows,
  };
};

const getUsers = (query) => listUsers(query);

const getApplicantDetail = async (userId) => {
  const detail = await findUserWithApplications(userId);
  if (!detail) {
    throw new AppError('Applicant not found.', 404, 'NOT_FOUND');
  }
  return detail;
};

const setUserAccountStatus = async ({ admin, targetUserId, isActive, reason }) => {
  if (admin._id.toString() === targetUserId.toString()) {
    throw new AppError('Administrators cannot disable their own account.', 400, 'SELF_ACTION_FORBIDDEN');
  }
  if (!reason || String(reason).trim().length < 5) {
    throw new AppError('A mandatory reason (at least 5 characters) is required.', 422, 'REASON_REQUIRED');
  }

  const target = await User.findById(targetUserId).select('-password');
  if (!target) {
    throw new AppError('Account not found.', 404, 'NOT_FOUND');
  }

  const previousActive = target.isActive !== false;
  const updated = await updateUserStatus(targetUserId, Boolean(isActive));

  await createAdminLog({
    adminId: admin._id,
    action: 'USER_STATUS_UPDATED',
    target: 'User',
    targetId: updated._id,
    details: {
      previousStatus: previousActive ? 'active' : 'disabled',
      newStatus: Boolean(isActive) ? 'active' : 'disabled',
      adminNote: String(reason).trim(),
    },
  });

  return updated;
};

const createAdminAccount = async ({ admin, name, email, password }) => {
  const exists = await User.findOne({ email: String(email).toLowerCase() });
  if (exists) {
    throw new AppError('Email already registered.', 409, 'EMAIL_EXISTS');
  }
  const created = await User.create({ name, email, password, role: 'admin', isActive: true });

  await createAdminLog({
    adminId: admin._id,
    action: 'ADMIN_ACCOUNT_CREATED',
    target: 'User',
    targetId: created._id,
    details: {
      newStatus: 'active',
      adminNote: `Created administrator account for ${created.email}`,
    },
  });

  return created.toJSON();
};

const getAuditLogs = (query) => recentAdminLogs(query);

const overrideDecision = async ({ admin, applicationId, status, adminNote }) => {
  if (!adminNote || String(adminNote).trim().length < 5) {
    throw new AppError('A mandatory decision reason (at least 5 characters) is required.', 422, 'REASON_REQUIRED');
  }

  const existing = await findRawApplicationById(applicationId);
  if (!existing) {
    throw new AppError('Application not found.', 404, 'NOT_FOUND');
  }

  const previousStatus = existing.status;
  const mlRecommendation = existing.prediction || null;
  const isOverride = Boolean(
    mlRecommendation && (
      (mlRecommendation === 'Approved' && status === 'rejected') ||
      (mlRecommendation === 'Rejected' && status === 'approved')
    )
  );

  const application = await updateApplication(applicationId, {
    status,
    adminOverride: true,
    adminNote: String(adminNote).trim(),
  });

  await createAdminLog({
    adminId: admin._id,
    action: isOverride ? 'OVERRIDE_DECISION' : 'ADMIN_DECISION',
    target: 'LoanApplication',
    targetId: application._id,
    details: {
      previousStatus,
      newStatus: status,
      mlRecommendation,
      wasOverride: isOverride,
      adminNote: String(adminNote).trim(),
    },
  });

  const appCode = application._id.toString().slice(-8).toUpperCase();
  const notifUserId = application.userId?._id || application.userId;

  const notifTitleMap = {
    approved: `Loan #${appCode} Approved`,
    rejected: `Loan #${appCode} Declined`,
    info_requested: `Additional Info Requested for #${appCode}`,
    under_review: `Loan #${appCode} Under Review`,
  };

  if (notifUserId) {
    createNotification({
      userId: notifUserId,
      applicationId: application._id,
      type: status === 'approved' ? 'approved' : status === 'rejected' ? 'rejected' : status === 'info_requested' ? 'info_requested' : 'review',
      title: notifTitleMap[status] || `Loan #${appCode} Updated`,
      message: String(adminNote).trim(),
    }).catch(() => {});
  }

  if (application.userId?.email) {
    const emailType = status === 'approved' ? 'approved'
      : status === 'rejected' ? 'rejected'
      : status === 'info_requested' ? 'info_requested'
      : 'review';

    await sendLoanEmail({
      to: application.userId.email,
      type: emailType,
      name: application.userId.name,
      appId: appCode,
      amount: application.loanAmount,
      status,
      confidence: application.confidence,
      reasons: application.reasons,
      adminNote: String(adminNote).trim(),
      userId: notifUserId,
      applicationId: application._id,
    }).catch(() => {});
  }

  return application;
};

module.exports = {
  getDashboard,
  getApplications,
  getApplicationDetailForAdmin,
  getUsers,
  getApplicantDetail,
  setUserAccountStatus,
  createAdminAccount,
  getAuditLogs,
  overrideDecision,
};
