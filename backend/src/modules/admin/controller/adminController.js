const {
  getDashboard,
  getApplications,
  getUsers,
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
    const data = await getApplications(req.query);
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
};

const users = async (req, res, next) => {
  try {
    const data = await getUsers(req.query);
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
};

const auditLogs = async (req, res, next) => {
  try {
    const data = await getAuditLogs(req.query);
    res.json({ success: true, count: data.length, data });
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

module.exports = { dashboard, applications, users, auditLogs, override };
