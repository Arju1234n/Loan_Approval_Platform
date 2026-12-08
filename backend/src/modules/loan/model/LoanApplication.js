const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  docType:      { type: String, required: true, trim: true },
  originalName: { type: String, required: true, trim: true },
  storedName:   { type: String, required: true },
  mimeType:     { type: String, required: true },
  size:         { type: Number, required: true },
  uploadedBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  uploadedAt:   { type: Date, default: Date.now },
}, { _id: true });

const featureImportanceSchema = new mongoose.Schema({
  feature:    { type: String, required: true },
  importance: { type: Number, required: true },
}, { _id: false });

const loanApplicationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

  // Applicant Details
  income:             { type: Number, required: true },
  coApplicantIncome:  { type: Number, default: 0 },
  employmentStatus:   { type: String, required: true },
  age:                { type: Number, required: true },
  maritalStatus:      { type: String, required: true },
  dependents:         { type: Number, default: 0 },
  gender:             { type: String },
  educationLevel:     { type: String },
  employerCategory:   { type: String },

  // Financial Details
  creditScore:            { type: Number, required: true },
  existingLoans:          { type: Number, default: 0 },
  monthlyDebtObligations: { type: Number, default: 0 },
  dtiRatio:               { type: Number, required: true },
  savings:                { type: Number, default: 0 },
  collateralValue:        { type: Number, default: 0 },

  // Loan Details
  loanAmount:         { type: Number, required: true },
  loanTerm:           { type: Number, required: true },
  loanPurpose:        { type: String, required: true },
  propertyArea:       { type: String },

  // ML Decision-Support Risk Assessment
  prediction:            { type: String, enum: ['Approved', 'Rejected'] },
  confidence:            { type: Number },
  approvalProbability:   { type: Number },
  riskLevel:             { type: String },
  modelVersion:          { type: String },
  mlStatus:              { type: String, enum: ['completed', 'unavailable'], default: 'completed' },
  reasons:               [{ type: String }],
  riskFactors:           [{ type: String }],
  topFeatureImportances: [featureImportanceSchema],

  // Validated supporting documents attached by applicant
  documents: [documentSchema],

  // Administrative Workflow Status (ML never auto-finalizes)
  status: {
    type: String,
    enum: ['pending', 'pending_review', 'under_review', 'info_requested', 'approved', 'rejected'],
    default: 'pending_review',
    index: true,
  },
  adminOverride:      { type: Boolean, default: false },
  adminNote:          { type: String },
  applicantResponse:  { type: String },
  idempotencyKey:     { type: String },
  emailSent:          { type: Boolean, default: false },
}, { timestamps: true });

loanApplicationSchema.index({ userId: 1, createdAt: -1 });
loanApplicationSchema.index({ status: 1, createdAt: -1 });
loanApplicationSchema.index({ userId: 1, idempotencyKey: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('LoanApplication', loanApplicationSchema);
