const {
  submitApplication,
  getUserApplications,
  getApplicationById,
  respondToApplicationInfoRequest,
} = require('../service/loanService');

// POST /api/loans/apply
const applyForLoan = async (req, res, next) => {
  try {
    const idempotencyKey = req.get('X-Idempotency-Key') || req.body.idempotencyKey || null;
    const application = await submitApplication(
      req.user._id,
      req.user.email,
      req.user.name,
      req.body,
      idempotencyKey,
    );
    res.status(201).json({ success: true, data: application });
  } catch (err) {
    next(err);
  }
};

// GET /api/loans/my-applications
const getMyApplications = async (req, res, next) => {
  try {
    const applications = await getUserApplications(req.user._id);
    res.json({ success: true, count: applications.length, data: applications });
  } catch (err) {
    next(err);
  }
};

// GET /api/loans/:id
const getApplication = async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const application = await getApplicationById(req.params.id, req.user._id, isAdmin);
    res.json({ success: true, data: application });
  } catch (err) {
    next(err);
  }
};

// POST /api/loans/:id/respond
const respondToInfoRequest = async (req, res, next) => {
  try {
    const application = await respondToApplicationInfoRequest(
      req.params.id,
      req.user._id,
      req.body.applicantResponse,
    );
    res.json({ success: true, data: application });
  } catch (err) {
    next(err);
  }
};

module.exports = { applyForLoan, getMyApplications, getApplication, respondToInfoRequest };
