const mongoose = require('mongoose');
const LoanApplication = require('../model/LoanApplication');
const PredictionResult = require('../model/PredictionResult');
const User = require('../../auth/model/User');
const { escapeRegex } = require('../../../utils/security');

const createApplication = (payload) => LoanApplication.create(payload);

const createPredictionResult = (payload) => PredictionResult.create(payload);

const findPredictionByApplicationId = (applicationId) =>
  PredictionResult.findOne({ applicationId }).sort({ createdAt: -1 });

const findApplicationsByUser = (userId) =>
  LoanApplication.find({ userId }).sort({ createdAt: -1 });

const findRawApplicationById = (appId) =>
  LoanApplication.findById(appId).populate('userId', 'name email phone isActive');

const findApplicationById = (appId, userId, isAdmin = false) => {
  const query = isAdmin ? { _id: appId } : { _id: appId, userId };
  return LoanApplication.findOne(query).populate('userId', 'name email phone isActive');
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

async function buildApplicationFilter({
  search,
  status,
  riskLevel,
  prediction,
  dateFrom,
  dateTo,
  minAmount,
  maxAmount,
} = {}) {
  const query = {};
  if (status) query.status = status;
  if (riskLevel) query.riskLevel = riskLevel;
  if (prediction) query.prediction = prediction;

  if (dateFrom || dateTo) {
    query.createdAt = {};
    if (dateFrom) query.createdAt.$gte = new Date(dateFrom);
    if (dateTo) query.createdAt.$lte = new Date(dateTo);
  }

  if (minAmount !== undefined || maxAmount !== undefined) {
    query.loanAmount = {};
    if (minAmount !== undefined && minAmount !== '') query.loanAmount.$gte = Number(minAmount);
    if (maxAmount !== undefined && maxAmount !== '') query.loanAmount.$lte = Number(maxAmount);
  }

  if (search) {
    const trimmed = String(search).trim();
    const safeRegex = new RegExp(escapeRegex(trimmed), 'i');
    const matchingUsers = await User.find({
      $or: [{ name: safeRegex }, { email: safeRegex }],
    }).select('_id').lean();

    const orClauses = [
      { loanPurpose: safeRegex },
      { propertyArea: safeRegex },
      { employmentStatus: safeRegex },
    ];
    if (matchingUsers.length > 0) {
      orClauses.push({ userId: { $in: matchingUsers.map((u) => u._id) } });
    }
    if (mongoose.isValidObjectId(trimmed)) {
      orClauses.push({ _id: trimmed });
    }
    query.$or = orClauses;
  }

  return query;
}

const listApplications = async (filters = {}) => {
  const query = await buildApplicationFilter(filters);
  const sortFieldWhitelist = new Set(['createdAt', 'loanAmount', 'creditScore', 'dtiRatio', 'status']);
  const sortBy = sortFieldWhitelist.has(filters.sortBy) ? filters.sortBy : 'createdAt';
  const sortDir = filters.sortOrder === 'asc' ? 1 : -1;
  const page = Math.max(Number(filters.page) || 1, 1);
  const limit = Math.min(Math.max(Number(filters.limit) || 100, 1), 500);
  const skip = (page - 1) * limit;

  const [rows, total] = await Promise.all([
    LoanApplication.find(query)
      .populate('userId', 'name email isActive')
      .sort({ [sortBy]: sortDir })
      .skip(skip)
      .limit(limit),
    LoanApplication.countDocuments(query),
  ]);

  return { rows, total, page, totalPages: Math.max(Math.ceil(total / limit), 1) };
};

const updateApplication = (id, payload) =>
  LoanApplication.findByIdAndUpdate(id, payload, { returnDocument: 'after' }).populate('userId', 'name email');

module.exports = {
  createApplication,
  createPredictionResult,
  findPredictionByApplicationId,
  findApplicationsByUser,
  findRawApplicationById,
  findApplicationById,
  findByIdempotencyKey,
  findRecentDuplicate,
  listApplications,
  updateApplication,
};
