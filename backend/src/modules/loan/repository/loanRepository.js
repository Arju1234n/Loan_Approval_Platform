const LoanApplication = require('../model/LoanApplication');
const PredictionResult = require('../model/PredictionResult');
const { escapeRegex } = require('../../../utils/security');

const createApplication = (payload) => LoanApplication.create(payload);

const createPredictionResult = (payload) => PredictionResult.create(payload);

const findApplicationsByUser = (userId) =>
  LoanApplication.find({ userId }).sort({ createdAt: -1 });

const findRawApplicationById = (appId) =>
  LoanApplication.findById(appId).populate('userId', 'name email');

const findApplicationById = (appId, userId, isAdmin = false) => {
  const query = isAdmin ? { _id: appId } : { _id: appId, userId };
  return LoanApplication.findOne(query).populate('userId', 'name email');
};

const findByIdempotencyKey = (userId, idempotencyKey) =>
  LoanApplication.findOne({ userId, idempotencyKey });

const findRecentDuplicate = (userId, loanAmount, loanPurpose, loanTerm, windowMs = 30000) => {
  const cutoff = new Date(Date.now() - windowMs);
  return LoanApplication.findOne({
    userId,
    loanAmount,
    loanPurpose,
    loanTerm,
    createdAt: { $gte: cutoff },
  });
};

const listApplications = ({ search, status, prediction, limit = 100 } = {}) => {
  const query = {};
  if (status) query.status = status;
  if (prediction) query.prediction = prediction;
  if (search) {
    const safeRegex = new RegExp(escapeRegex(search), 'i');
    query.$or = [
      { loanPurpose: safeRegex },
      { propertyArea: safeRegex },
      { employmentStatus: safeRegex },
    ];
  }

  return LoanApplication.find(query)
    .populate('userId', 'name email')
    .sort({ createdAt: -1 })
    .limit(Math.min(Number(limit) || 100, 500));
};

const updateApplication = (id, payload) =>
  LoanApplication.findByIdAndUpdate(id, payload, { returnDocument: 'after' }).populate('userId', 'name email');

module.exports = {
  createApplication,
  createPredictionResult,
  findApplicationsByUser,
  findRawApplicationById,
  findApplicationById,
  findByIdempotencyKey,
  findRecentDuplicate,
  listApplications,
  updateApplication,
};
