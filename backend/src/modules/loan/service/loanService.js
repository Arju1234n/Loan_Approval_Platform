const AppError = require('../../../utils/AppError');
const { calculateAuthoritativeDTI } = require('../../../utils/finance');
const { predictLoanRisk } = require('../../../services/mlServiceClient');
const { persistValidatedDocument, resolveSafeUploadPath } = require('../../../middleware/upload');
const {
  createApplication,
  createPredictionResult,
  findPredictionByApplicationId,
  findApplicationsByUser,
  findRawApplicationById,
  findByIdempotencyKey,
  findRecentDuplicate,
} = require('../repository/loanRepository');
const { createNotification } = require('../../notification/service/notificationService');
const { sendLoanEmail } = require('../../../utils/email');

function deriveRiskLevel(prediction, confidence) {
  if (!prediction || confidence == null) return 'Pending Assessment';
  if (prediction === 'Approved' && confidence >= 0.75) return 'Low Risk';
  if (prediction === 'Rejected' && confidence >= 0.75) return 'High Risk';
  return 'Moderate Risk';
}

const submitApplication = async (userId, userEmail, userName, body, idempotencyKey = null) => {
  const {
    income, coApplicantIncome = 0, employmentStatus, age, maritalStatus,
    dependents = 0, gender, educationLevel, employerCategory,
    creditScore, existingLoans = 0, monthlyDebtObligations = 0,
    savings = 0, collateralValue = 0,
    loanAmount, loanTerm, loanPurpose, propertyArea,
  } = body;

  const normalizedKey = idempotencyKey || body.idempotencyKey || undefined;
  if (normalizedKey) {
    const existingByKey = await findByIdempotencyKey(userId, normalizedKey);
    if (existingByKey) {
      throw new AppError('Duplicate request: this application has already been submitted.', 409, 'DUPLICATE_REQUEST');
    }
  } else {
    const recentDup = await findRecentDuplicate(userId, loanAmount, loanPurpose, loanTerm);
    if (recentDup) {
      throw new AppError('Duplicate submission detected. Please wait before submitting the same request again.', 409, 'DUPLICATE_REQUEST');
    }
  }

  const computedDti = calculateAuthoritativeDTI({
    income,
    coApplicantIncome,
    monthlyDebtObligations,
    loanAmount,
    loanTerm,
  });

  let prediction = null;
  let confidence = null;
  let approvalProbability = null;
  let reasons = [];
  let riskFactors = [];
  let topFeatureImportances = [];
  let modelVersion = null;
  let riskLevel = 'Pending Assessment';
  let mlStatus = 'completed';
  let mlResponse = null;

  try {
    const mlPayload = {
      applicant_income: income,
      coapplicant_income: coApplicantIncome,
      employment_status: employmentStatus,
      age,
      marital_status: maritalStatus,
      dependents,
      credit_score: creditScore,
      existing_loans: existingLoans,
      dti_ratio: computedDti,
      savings,
      collateral_value: collateralValue,
      loan_amount: loanAmount,
      loan_term: loanTerm,
      loan_purpose: loanPurpose,
      property_area: propertyArea,
      education_level: educationLevel,
      gender,
      employer_category: employerCategory,
    };

    const data = await predictLoanRisk(mlPayload);

    prediction = data.prediction || null;
    confidence = typeof data.confidence === 'number' ? data.confidence : null;
    approvalProbability = typeof data.approval_probability === 'number' ? data.approval_probability : null;
    reasons = data.reasons || [];
    riskFactors = data.risk_factors || [];
    topFeatureImportances = Array.isArray(data.top_feature_importances) ? data.top_feature_importances : [];
    modelVersion = data.model_version || data.model_used || null;
    riskLevel = data.risk_level || data.risk_class || deriveRiskLevel(prediction, confidence);
    mlResponse = data;
  } catch (err) {
    mlStatus = 'unavailable';
    if (process.env.NODE_ENV !== 'test') {
      console.error('[ML] Prediction unavailable, queuing application for review:', err.message);
    }
  }

  const application = await createApplication({
    userId,
    income,
    coApplicantIncome,
    employmentStatus,
    age,
    maritalStatus,
    dependents,
    gender,
    educationLevel,
    employerCategory,
    creditScore,
    existingLoans,
    monthlyDebtObligations,
    dtiRatio: computedDti,
    savings,
    collateralValue,
    loanAmount,
    loanTerm,
    loanPurpose,
    propertyArea,
    prediction,
    confidence,
    approvalProbability,
    riskLevel,
    modelVersion,
    mlStatus,
    reasons,
    riskFactors,
    topFeatureImportances,
    status: 'pending_review',
    ...(normalizedKey ? { idempotencyKey: normalizedKey } : {}),
  });

  if (prediction && confidence !== null) {
    await createPredictionResult({
      applicationId: application._id,
      userId,
      prediction,
      confidence,
      reasons,
      riskFactors,
      modelUsed: mlResponse?.model_used || modelVersion,
      rawResponse: mlResponse,
    });
  }

  const appCode = application._id.toString().slice(-8).toUpperCase();
  createNotification({
    userId,
    applicationId: application._id,
    type: 'submission',
    title: `Application #${appCode} Submitted`,
    message: mlStatus === 'completed'
      ? `Your ${loanPurpose} loan application is pending underwriting review.`
      : `Your ${loanPurpose} loan application was received and queued for manual review (ML scoring unavailable).`,
  }).catch(() => {});

  sendLoanEmail({
    to: userEmail,
    type: 'submission',
    name: userName,
    appId: appCode,
    amount: loanAmount,
    status: 'pending_review',
    confidence,
    reasons,
    userId,
    applicationId: application._id,
  }).catch(() => {});

  return application;
};

const getUserApplications = async (userId) => findApplicationsByUser(userId);

const getApplicationById = async (appId, userId, isAdmin = false) => {
  const application = await findRawApplicationById(appId);
  if (!application) {
    throw new AppError('Application not found.', 404, 'NOT_FOUND');
  }
  const ownerId = application.userId?._id ? application.userId._id.toString() : application.userId?.toString();
  if (!isAdmin && ownerId !== userId.toString()) {
    throw new AppError('Not authorized to access this application.', 403, 'FORBIDDEN');
  }
  return application;
};

const respondToApplicationInfoRequest = async (appId, userId, applicantResponse) => {
  const application = await findRawApplicationById(appId);
  if (!application) {
    throw new AppError('Application not found.', 404, 'NOT_FOUND');
  }
  const ownerId = application.userId?._id ? application.userId._id.toString() : application.userId?.toString();
  if (ownerId !== userId.toString()) {
    throw new AppError('Not authorized to respond to this application.', 403, 'FORBIDDEN');
  }
  if (!['info_requested', 'under_review'].includes(application.status)) {
    throw new AppError('Additional information has not been requested for this application.', 400, 'INVALID_STATE');
  }

  application.applicantResponse = applicantResponse;
  application.status = 'pending_review';
  await application.save();

  const appCode = application._id.toString().slice(-8).toUpperCase();
  createNotification({
    userId,
    applicationId: application._id,
    type: 'review',
    title: `Response Submitted for #${appCode}`,
    message: 'Your additional information was received and the application returned to Pending Review.',
  }).catch(() => {});

  return application;
};

const attachDocumentToApplication = async ({ appId, userId, docType = 'other', file }) => {
  const application = await findRawApplicationById(appId);
  if (!application) {
    throw new AppError('Application not found.', 404, 'NOT_FOUND');
  }
  const ownerId = application.userId?._id ? application.userId._id.toString() : application.userId?.toString();
  if (ownerId !== userId.toString()) {
    throw new AppError('Not authorized to upload documents to this application.', 403, 'FORBIDDEN');
  }

  const persisted = persistValidatedDocument(file);
  application.documents.push({
    docType: String(docType || 'other').trim().slice(0, 50),
    ...persisted,
    uploadedBy: userId,
    uploadedAt: new Date(),
  });
  await application.save();

  return application.documents[application.documents.length - 1];
};

const getApplicationDocument = async ({ appId, docId, userId, isAdmin = false }) => {
  const application = await getApplicationById(appId, userId, isAdmin);
  const doc = application.documents.id(docId);
  if (!doc) {
    throw new AppError('Document not found.', 404, 'NOT_FOUND');
  }
  const filePath = resolveSafeUploadPath(doc.storedName);
  return { doc, filePath };
};

module.exports = {
  submitApplication,
  getUserApplications,
  getApplicationById,
  respondToApplicationInfoRequest,
  attachDocumentToApplication,
  getApplicationDocument,
  findPredictionByApplicationId,
};
