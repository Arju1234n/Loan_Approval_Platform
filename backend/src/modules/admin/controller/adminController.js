const {
  getDashboard,
  getApplications,
  getApplicationDetailForAdmin,
  getUsers,
  getApplicantDetail,
  setUserAccountStatus,
  createAdminAccount,
  getAuditLogs,
  overrideDecision,
} = require('../service/adminService');

const dashboard = async (_req, res, next) => {
  try {
    res.json({ success: true, data: await getDashboard() });
  } catch (err) {
    next(err);
  }
};

const applications = async (req, res, next) => {
  try {
    const result = await getApplications(req.query);
    res.json({
      success: true,
      count: result.rows.length,
      total: result.total,
      page: result.page,
      totalPages: result.totalPages,
      data: result.rows,
    });
  } catch (err) {
    next(err);
  }
};

const applicationDetail = async (req, res, next) => {
  try {
    const data = await getApplicationDetailForAdmin(req.params.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const users = async (req, res, next) => {
  try {
    const result = await getUsers(req.query);
    res.json({
      success: true,
      count: result.rows.length,
      total: result.total,
      page: result.page,
      totalPages: result.totalPages,
      data: result.rows,
    });
  } catch (err) {
    next(err);
  }
};

const userDetail = async (req, res, next) => {
  try {
    const data = await getApplicantDetail(req.params.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const updateUserStatusHandler = async (req, res, next) => {
  try {
    const data = await setUserAccountStatus({
      admin: req.user,
      targetUserId: req.params.id,
      isActive: req.body.isActive,
      reason: req.body.reason,
    });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const createAdminHandler = async (req, res, next) => {
  try {
    const data = await createAdminAccount({
      admin: req.user,
      name: req.body.name,
      email: req.body.email,
      password: req.body.password,
    });
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const auditLogs = async (req, res, next) => {
  try {
    const result = await getAuditLogs(req.query);
    res.json({
      success: true,
      count: result.rows.length,
      total: result.total,
      page: result.page,
      totalPages: result.totalPages,
      data: result.rows,
    });
  } catch (err) {
    next(err);
  }
};

const override = async (req, res, next) => {
  try {
    const data = await overrideDecision({
      admin: req.user,
      applicationId: req.params.id,
      status: req.body.status,
      adminNote: req.body.adminNote,
    });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  dashboard,
  applications,
  applicationDetail,
  users,
  userDetail,
  updateUserStatusHandler,
  createAdminHandler,
  auditLogs,
  override,
};
