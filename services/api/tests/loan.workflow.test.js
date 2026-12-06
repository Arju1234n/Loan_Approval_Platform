const http = require('http');
const request = require('supertest');
const app = require('../src/app');
const User = require('../src/modules/auth/model/User');
const { connectTestDb, clearTestDb, disconnectTestDb } = require('./helpers/dbHelper');

let mlServer;
let mlPort;

function startMockMlServer() {
  return new Promise((resolve) => {
    mlServer = http.createServer((req, res) => {
      if (req.url === '/health') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ status: 'healthy', model: 'Random Forest', model_version: '2.0.0' }));
      }
      if (req.url === '/model-info') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({
          model_version: '2.0.0',
          best_model: 'Random Forest',
          calibrated: true,
          all_results: { 'Random Forest': { accuracy: 0.94, f1_score: 0.91, roc_auc: 0.97 } },
        }));
      }
      if (req.url === '/predict' && req.method === 'POST') {
        let raw = '';
        req.on('data', (chunk) => { raw += chunk; });
        req.on('end', () => {
          const body = JSON.parse(raw || '{}');
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            prediction: 'Approved',
            approved: true,
            risk_class: 'Low Risk',
            confidence: 0.88,
            approval_probability: 0.88,
            reasons: ['Strong Credit Score (>=750)', 'Healthy Debt-to-Income Ratio (<=30%)'],
            risk_factors: [],
            model_used: 'Random Forest',
            model_version: '2.0.0',
            observed_dti: body.dti_ratio,
          }));
        });
        return;
      }
      res.writeHead(404);
      res.end();
    });

    mlServer.listen(0, '127.0.0.1', () => {
      mlPort = mlServer.address().port;
      process.env.ML_SERVICE_URL = `http://127.0.0.1:${mlPort}`;
      resolve();
    });
  });
}

const VALID_LOAN_PAYLOAD = {
  income: 80000,
  coApplicantIncome: 20000,
  employmentStatus: 'Salaried',
  age: 32,
  maritalStatus: 'Married',
  dependents: 1,
  gender: 'Female',
  educationLevel: 'Graduate',
  employerCategory: 'MNC',
  creditScore: 760,
  existingLoans: 1,
  monthlyDebtObligations: 15000,
  dtiRatio: 0.01, // Intentionally tampered client DTI — must be ignored by server
  savings: 150000,
  collateralValue: 200000,
  loanAmount: 360000,
  loanTerm: 36,
  loanPurpose: 'Home',
  propertyArea: 'Urban',
};

beforeAll(async () => {
  await connectTestDb();
  await startMockMlServer();
});

afterEach(async () => {
  await clearTestDb();
});

afterAll(async () => {
  if (mlServer) {
    await new Promise((resolve) => mlServer.close(resolve));
  }
  await disconnectTestDb();
});

describe('Loan Application, IDOR, Override & Complete Workflow', () => {
  test('rejects invalid loan applications with 422', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Tester', email: 'tester@example.com', password: 'Password123',
    });
    const token = reg.body.token;

    const invalidRes = await request(app)
      .post('/api/loans/apply')
      .set('Authorization', `Bearer ${token}`)
      .send({
        ...VALID_LOAN_PAYLOAD,
        age: 16,
        creditScore: 200,
        employmentStatus: 'Unemployed',
        employerCategory: 'Private',
      });

    expect(invalidRes.status).toBe(422);
    expect(invalidRes.body.errors.length).toBeGreaterThanOrEqual(3);
  });

  test('prevents IDOR when accessing another user application and rejects duplicate requests', async () => {
    const userA = await request(app).post('/api/auth/register').send({
      name: 'User A', email: 'usera@example.com', password: 'Password123',
    });
    const userB = await request(app).post('/api/auth/register').send({
      name: 'User B', email: 'userb@example.com', password: 'Password123',
    });

    const key = 'unique-submission-key-123';
    const createRes = await request(app)
      .post('/api/loans/apply')
      .set('Authorization', `Bearer ${userA.body.token}`)
      .set('X-Idempotency-Key', key)
      .send(VALID_LOAN_PAYLOAD);

    expect(createRes.status).toBe(201);
    const appId = createRes.body.data._id;

    // Duplicate idempotency key -> 409
    const dupRes = await request(app)
      .post('/api/loans/apply')
      .set('Authorization', `Bearer ${userA.body.token}`)
      .set('X-Idempotency-Key', key)
      .send(VALID_LOAN_PAYLOAD);
    expect(dupRes.status).toBe(409);

    // Rapid duplicate without idempotency key -> 409
    const rapidDupRes = await request(app)
      .post('/api/loans/apply')
      .set('Authorization', `Bearer ${userA.body.token}`)
      .send(VALID_LOAN_PAYLOAD);
    expect(rapidDupRes.status).toBe(409);

    // IDOR attempt by User B -> 403
    const idorRes = await request(app)
      .get(`/api/loans/${appId}`)
      .set('Authorization', `Bearer ${userB.body.token}`);
    expect(idorRes.status).toBe(403);
  });

  test('executes complete loan lifecycle with server-computed DTI, mandatory override reason, audit log, notifications & analytics', async () => {
    // 1. Register & login applicant
    const userReg = await request(app).post('/api/auth/register').send({
      name: 'Priya Sharma', email: 'priya@example.com', password: 'Password123',
    });
    const userToken = userReg.body.token;

    // 2. Submit loan application (DTI must be computed server-side as (15000 + 360000/36)/100000 = 0.25)
    const applyRes = await request(app)
      .post('/api/loans/apply')
      .set('Authorization', `Bearer ${userToken}`)
      .send(VALID_LOAN_PAYLOAD);

    expect(applyRes.status).toBe(201);
    const createdApp = applyRes.body.data;
    expect(createdApp.dtiRatio).toBe(0.25);
    expect(createdApp.status).toBe('pending_review');
    expect(createdApp.prediction).toBe('Approved');
    expect(createdApp.riskLevel).toBe('Low Risk');
    expect(createdApp.modelVersion).toBe('2.0.0');

    // 3. Seed & login admin
    await User.create({
      name: 'Chief Underwriter',
      email: 'admin@creditwise.com',
      password: 'AdminPassword123',
      role: 'admin',
    });
    const adminLogin = await request(app)
      .post('/api/auth/admin/login')
      .send({ email: 'admin@creditwise.com', password: 'AdminPassword123' });
    expect(adminLogin.status).toBe(200);
    const adminToken = adminLogin.body.token;

    // 4. Admin override without reason -> 422
    const noReasonRes = await request(app)
      .patch(`/api/admin/applications/${createdApp._id}/override`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved', adminNote: '' });
    expect(noReasonRes.status).toBe(422);

    // 5. Admin requests additional information
    const infoReqRes = await request(app)
      .patch(`/api/admin/applications/${createdApp._id}/override`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'info_requested', adminNote: 'Please verify latest 3 months salary slips.' });
    expect(infoReqRes.status).toBe(200);
    expect(infoReqRes.body.data.status).toBe('info_requested');

    // 6. Applicant submits response -> returns to pending_review
    const respondRes = await request(app)
      .post(`/api/loans/${createdApp._id}/respond`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ applicantResponse: 'Salary slips verified and employer HR contact provided.' });
    expect(respondRes.status).toBe(200);
    expect(respondRes.body.data.status).toBe('pending_review');

    // 7. Admin approves application with mandatory reason
    const approveRes = await request(app)
      .patch(`/api/admin/applications/${createdApp._id}/override`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved', adminNote: 'Income and collateral verified cleanly.' });
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.data.status).toBe('approved');
    expect(approveRes.body.data.adminOverride).toBe(true);

    // 8. Audit logs recorded
    const auditRes = await request(app)
      .get(`/api/admin/audit-logs?targetId=${createdApp._id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(auditRes.status).toBe(200);
    expect(auditRes.body.count).toBe(2);

    // 9. Applicant notifications created & readable
    const notifRes = await request(app)
      .get('/api/notifications/my')
      .set('Authorization', `Bearer ${userToken}`);
    expect(notifRes.status).toBe(200);
    expect(notifRes.body.count).toBeGreaterThanOrEqual(3);

    // 10. Real MongoDB analytics aggregations
    const analyticsRes = await request(app)
      .get('/api/analytics')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(analyticsRes.status).toBe(200);
    expect(analyticsRes.body.data.totalApplications).toBe(1);
    expect(analyticsRes.body.data.approvedApplications).toBe(1);
    expect(analyticsRes.body.data.approvalRate).toBe(100);
    expect(analyticsRes.body.data.riskDistribution.length).toBeGreaterThanOrEqual(1);
    expect(analyticsRes.body.data.modelPerformance.best_model).toBe('Random Forest');
  });
});
