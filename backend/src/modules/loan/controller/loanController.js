const fs = require('fs');
const {
  submitApplication,
  getUserApplications,
  getApplicationById,
  respondToApplicationInfoRequest,
  attachDocumentToApplication,
  getApplicationDocument,
} = require('../service/loanService');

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

const getMyApplications = async (req, res, next) => {
  try {
    const applications = await getUserApplications(req.user._id);
    res.json({ success: true, count: applications.length, data: applications });
  } catch (err) {
    next(err);
  }
};

const getApplication = async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const application = await getApplicationById(req.params.id, req.user._id, isAdmin);
    res.json({ success: true, data: application });
  } catch (err) {
    next(err);
  }
};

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

const uploadDocument = async (req, res, next) => {
  try {
    const doc = await attachDocumentToApplication({
      appId: req.params.id,
      userId: req.user._id,
      docType: req.body?.docType,
      file: req.file,
    });
    res.status(201).json({ success: true, data: doc });
  } catch (err) {
    next(err);
  }
};

const listDocuments = async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const application = await getApplicationById(req.params.id, req.user._id, isAdmin);
    res.json({ success: true, count: application.documents?.length || 0, data: application.documents || [] });
  } catch (err) {
    next(err);
  }
};

const downloadDocument = async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const { doc, filePath } = await getApplicationDocument({
      appId: req.params.id,
      docId: req.params.docId,
      userId: req.user._id,
      isAdmin,
    });
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'Stored document file is unavailable.' });
    }
    res.setHeader('Content-Type', doc.mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${doc.originalName.replace(/"/g, '')}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.sendFile(filePath);
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  applyForLoan,
  getMyApplications,
  getApplication,
  respondToInfoRequest,
  uploadDocument,
  listDocuments,
  downloadDocument,
};
