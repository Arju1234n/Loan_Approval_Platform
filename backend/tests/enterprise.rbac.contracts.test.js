const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const request = require('supertest');
const app = require('../src/app');
const User = require('../src/modules/auth/model/User');
const AdminLog = require('../src/modules/notification/model/AdminLog');
const { UPLOAD_DIR } = require('../src/middleware/upload');
const { ENDPOINTS } = require('../src/config/contracts');
const { getMlHealth, predictLoanRisk, shutdownMlWorker } = require('../src/services/mlServiceClient');
const { connectTestDb, clearTestDb, disconnectTestDb } = require('./helpers/dbHelper');

beforeAll(async () => {
  await connectTestDb();
});

afterEach(async () => {
  await clearTestDb();
});

afterAll(async () => {
  shutdownMlWorker();
  if (fs.existsSync(UPLOAD_DIR)) {
    fs.rmSync(UPLOAD_DIR, { recursive: true, force: true });
  }
  await disconnectTestDb();
});

async function registerCustomer(email = 'cust@example.com', name = 'Customer User') {
  const res = await request(app)
    .post(ENDPOINTS.AUTH.REGISTER)
    .send({ name, email, password: 'Password123!' });
  return { token: res.body.token, user: res.body.user };
}

async function createAndLoginAdmin(email = 'admin.ops@example.com', name = 'Ops Admin') {
  const admin = await User.create({ name, email, password: 'AdminPass123!', role: 'admin' });
  const res = await request(app)
    .post(ENDPOINTS.AUTH.ADMIN_LOGIN)
    .send({ email, password: 'AdminPass123!' });
  return { token: res.body.token, admin };
}

const VALID_LOAN_PAYLOAD = {
  income: 95000,
  coApplicantIncome: 15000,
  employmentStatus: 'Salaried',
  age: 34,
  maritalStatus: 'Married',
  dependents: 1,
  gender: 'Female',
  educationLevel: 'Graduate',
  employerCategory: 'MNC',
  creditScore: 760,
  existingLoans: 1,
  monthlyDebtObligations: 12000,
  savings: 150000,
  collateralValue: 300000,
  loanAmount: 450000,
  loanTerm: 36,
  loanPurpose: 'Home',
  propertyArea: 'Urban',
};

describe('Enterprise v1 API Contracts, RBAC, Immutability & Uploads', () => {
  test('enforces strict RBAC across v1 admin, underwriting, audit-logs, analytics, and system endpoints', async () => {
    const { token: custToken, user: cust } = await registerCustomer();

    // Customer cannot escalate own role via profile PATCH
    const patchRes = await request(app)
      .patch(ENDPOINTS.CUSTOMERS.PROFILE)
      .set('Authorization', `Bearer ${custToken}`)
      .send({ name: 'Updated Name', phone: '+91-9876543210', role: 'admin', isActive: false });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.user.role).toBe('user');
    expect(patchRes.body.user.isActive).toBe(true);
    expect(patchRes.body.user.name).toBe('Updated Name');

    // Customer blocked from all admin/ops endpoints
    const forbiddenEndpoints = [
      ['get', ENDPOINTS.ADMIN.DASHBOARD],
      ['get', ENDPOINTS.UNDERWRITING.LIST],
      ['get', ENDPOINTS.AUDIT_LOGS.LIST],
      ['get', ENDPOINTS.ANALYTICS.OVERVIEW],
      ['get', ENDPOINTS.ANALYTICS.EXPORT],
      ['get', ENDPOINTS.SYSTEM.SETTINGS],
      ['patch', ENDPOINTS.ADMIN.UPDATE_USER_STATUS.replace(':id', cust._id)],
    ];

    for (const [method, url] of forbiddenEndpoints) {
      const r = await request(app)[method](url).set('Authorization', `Bearer ${custToken}`);
      expect(r.status).toBe(403);
    }
  });

  test('supports forgot-password and reset-password with hashed expiring token', async () => {
    await registerCustomer('resetme@example.com');

    const forgotRes = await request(app)
      .post(ENDPOINTS.AUTH.FORGOT_PASSWORD)
      .send({ email: 'resetme@example.com' });
    expect(forgotRes.status).toBe(200);

    // Inspect DB hashed token existence & overwrite with deterministic test token
    const userDoc = await User.findOne({ email: 'resetme@example.com' }).select('+resetPasswordTokenHash +resetPasswordExpiresAt');
    expect(userDoc.resetPasswordTokenHash).toBeTruthy();

    const rawToken = 'test-reset-token-12345';
    userDoc.resetPasswordTokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    userDoc.resetPasswordExpiresAt = new Date(Date.now() + 60000);
    await userDoc.save();

    const resetRes = await request(app)
      .post(ENDPOINTS.AUTH.RESET_PASSWORD)
      .send({ token: rawToken, password: 'NewStrongPassword123!' });
    expect(resetRes.status).toBe(200);

    const loginRes = await request(app)
      .post(ENDPOINTS.AUTH.LOGIN)
      .send({ email: 'resetme@example.com', password: 'NewStrongPassword123!' });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.token).toBeTruthy();
  });

  test('enforces document upload magic-byte & extension validation plus IDOR prevention', async () => {
    const { token: ownerToken } = await registerCustomer('owner@example.com');
    const { token: intruderToken } = await registerCustomer('intruder@example.com');
    const { token: adminToken } = await createAndLoginAdmin();

    const appRes = await request(app)
      .post(ENDPOINTS.APPLICATIONS.CREATE)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send(VALID_LOAN_PAYLOAD);
    expect(appRes.status).toBe(201);
    const appId = appRes.body.data._id;

    // Reject disguised executable or invalid magic bytes claiming to be PDF
    const fakePdfRes = await request(app)
      .post(ENDPOINTS.APPLICATIONS.DOCUMENTS.replace(':id', appId))
      .set('Authorization', `Bearer ${ownerToken}`)
      .field('docType', 'income_proof')
      .attach('file', Buffer.from('MZ-not-a-pdf'), { filename: 'paystub.pdf', contentType: 'application/pdf' });
    expect(fakePdfRes.status).toBe(422);

    // Reject intruder trying to upload to owner's application
    const idorUploadRes = await request(app)
      .post(ENDPOINTS.APPLICATIONS.DOCUMENTS.replace(':id', appId))
      .set('Authorization', `Bearer ${intruderToken}`)
      .field('docType', 'income_proof')
      .attach('file', Buffer.from('%PDF-1.4\n%Valid mock header'), { filename: 'paystub.pdf', contentType: 'application/pdf' });
    expect(idorUploadRes.status).toBe(403);

    // Accept valid PDF uploaded by owner
    const validUploadRes = await request(app)
      .post(ENDPOINTS.APPLICATIONS.DOCUMENTS.replace(':id', appId))
      .set('Authorization', `Bearer ${ownerToken}`)
      .field('docType', 'income_proof')
      .attach('file', Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\n'), { filename: 'paystub.pdf', contentType: 'application/pdf' });
    expect(validUploadRes.status).toBe(201);
    const docId = validUploadRes.body.data._id;

    // Owner and Admin can download; intruder cannot
    const intruderDownload = await request(app)
      .get(`/api/v1/applications/${appId}/documents/${docId}`)
      .set('Authorization', `Bearer ${intruderToken}`);
    expect(intruderDownload.status).toBe(403);

    const adminDownload = await request(app)
      .get(ENDPOINTS.UNDERWRITING.DOCUMENT_DOWNLOAD.replace(':id', appId).replace(':docId', docId))
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminDownload.status).toBe(200);
    expect(adminDownload.headers['x-content-type-options']).toBe('nosniff');
  });

  test('enforces AdminLog immutability, admin underwriting filters, applicant toggle, analytics export & system settings', async () => {
    const { token: custToken, user: cust } = await registerCustomer('applicant1@example.com', 'Ravi Kumar');
    const { token: adminToken, admin } = await createAndLoginAdmin();

    const createRes = await request(app)
      .post(ENDPOINTS.APPLICATIONS.CREATE)
      .set('Authorization', `Bearer ${custToken}`)
      .send(VALID_LOAN_PAYLOAD);
    expect(createRes.status).toBe(201);
    const appId = createRes.body.data._id;

    // Underwriting search & filter
    const listRes = await request(app)
      .get(`${ENDPOINTS.UNDERWRITING.LIST}?search=Ravi&status=pending_review&page=1&limit=10`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.total).toBe(1);
    expect(listRes.body.data[0].userId.name).toBe('Ravi Kumar');

    // Decision updates status & writes immutable AdminLog
    const decisionRes = await request(app)
      .patch(ENDPOINTS.UNDERWRITING.DECISION.replace(':id', appId))
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved', adminNote: 'Verified strong credit score and income documentation.' });
    expect(decisionRes.status).toBe(200);
    expect(decisionRes.body.data.status).toBe('approved');

    // Verify AdminLog immutability at Mongoose layer and API layer
    const log = await AdminLog.findOne({ targetId: appId });
    expect(log).toBeTruthy();
    await expect(AdminLog.updateOne({ _id: log._id }, { $set: { action: 'TAMPERED' } })).rejects.toThrow(/immutable/i);
    await expect(AdminLog.deleteMany({})).rejects.toThrow(/immutable/i);

    const patchLogRes = await request(app)
      .patch(`${ENDPOINTS.AUDIT_LOGS.LIST}/${log._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ action: 'TAMPERED' });
    expect(patchLogRes.status).toBe(404);

    // Customer dashboard reflects approved count
    const custDashRes = await request(app)
      .get(ENDPOINTS.CUSTOMERS.DASHBOARD)
      .set('Authorization', `Bearer ${custToken}`);
    expect(custDashRes.status).toBe(200);
    expect(custDashRes.body.data.stats.total).toBe(1);
    expect(custDashRes.body.data.stats.approved).toBe(1);

    // Disable customer account & confirm login blocked
    const disableRes = await request(app)
      .patch(ENDPOINTS.ADMIN.UPDATE_USER_STATUS.replace(':id', cust._id))
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false, reason: 'Suspicious identity verification mismatch.' });
    expect(disableRes.status).toBe(200);
    expect(disableRes.body.data.isActive).toBe(false);

    const blockedLogin = await request(app)
      .post(ENDPOINTS.AUTH.LOGIN)
      .send({ email: 'applicant1@example.com', password: 'Password123!' });
    expect(blockedLogin.status).toBe(403);

    // Analytics DTI distribution + CSV export writes audit log
    const analyticsRes = await request(app)
      .get(ENDPOINTS.ANALYTICS.OVERVIEW)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(analyticsRes.status).toBe(200);
    expect(Array.isArray(analyticsRes.body.data.dtiDistribution)).toBe(true);

    const exportRes = await request(app)
      .get(`${ENDPOINTS.ANALYTICS.EXPORT}?format=csv`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(exportRes.status).toBe(200);
    expect(exportRes.text).toContain('totalApplications,1');

    // System health + settings update
    const healthRes = await request(app).get(ENDPOINTS.SYSTEM.HEALTH);
    expect(healthRes.status).toBe(200);
    expect(healthRes.body.data.database.status).toBe('connected');

    const settingsRes = await request(app)
      .patch(ENDPOINTS.SYSTEM.SETTINGS)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ manualReviewThresholdAmount: 500000, maintenanceBanner: 'Scheduled maintenance Sunday' });
    expect(settingsRes.status).toBe(200);
    expect(settingsRes.body.data.manualReviewThresholdAmount).toBe(500000);

    // Confirm admin self-disable is blocked
    const selfDisable = await request(app)
      .patch(ENDPOINTS.ADMIN.UPDATE_USER_STATUS.replace(':id', admin._id))
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false, reason: 'Attempt to disable self' });
    expect(selfDisable.status).toBe(400);
  });

  test('executes modular embedded Scikit-learn ML inference cleanly from backend/ml', async () => {
    const prevMlUrl = process.env.ML_SERVICE_URL;
    process.env.ML_SERVICE_URL = 'embedded';
    try {
      const health = await getMlHealth();
      expect(health.status).toBe('healthy');
      expect(health.model).toBe('Random Forest');

      const pred = await predictLoanRisk({
        applicant_income: 95000,
        coapplicant_income: 15000,
        employment_status: 'Salaried',
        age: 34,
        marital_status: 'Married',
        dependents: 1,
        credit_score: 760,
        existing_loans: 1,
        dti_ratio: 0.22,
        savings: 150000,
        collateral_value: 300000,
        loan_amount: 450000,
        loan_term: 36,
        loan_purpose: 'Home',
        property_area: 'Urban',
        education_level: 'Graduate',
        gender: 'Female',
        employer_category: 'MNC',
      });
      expect(['Approved', 'Rejected']).toContain(pred.prediction);
      expect(pred.decision_support_only).toBe(true);
      expect(Array.isArray(pred.top_feature_importances)).toBe(true);
    } finally {
      process.env.ML_SERVICE_URL = prevMlUrl;
      shutdownMlWorker();
    }
  });
});
