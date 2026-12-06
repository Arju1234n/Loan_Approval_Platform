const AppError = require('../../../utils/AppError');
const {
  listApplications,
  updateApplication,
  findRawApplicationById,
} = require('../../loan/repository/loanRepository');
const {
  listUsers,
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
  const [totalUsers, totalApplications, pending, approved, rejected, applications, users, decisions] =
    await Promise.all([
      countUsers(),
      countApplications(),
      countApplications({ status: { $in: ['pending', 'pending_review', 'under_review', 'info_requested'] } }),
      countApplications({ status: 'approved' }),
      countApplications({ status: 'rejected' }),
      recentApplications(),
      recentUsers(),
      recentAdminLogs({ limit: 20 }),
    ]);

  const approvalRate = totalApplications ? Math.round((approved / totalApplications) * 100) : 0;

  return {
    cards: { totalUsers, totalApplications, pending, approved, rejected, approvalRate },
    recentApplications: applications,
    recentUsers: users,
    recentDecisions: decisions,
  };
};

const getApplications = (query) => listApplications(query);
const getUsers = (query) => listUsers(query);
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
      userId: application.userId._id,
      applicationId: application._id,
    });
  }

  return application;
};

module.exports = { getDashboard, getApplications, getUsers, getAuditLogs, overrideDecision };
