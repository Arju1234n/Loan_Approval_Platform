const express = require('express');
const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../src/app');
const connectDB = require('../src/config/db');
const { connectTestDb, clearTestDb, disconnectTestDb } = require('./helpers/dbHelper');

describe('Resilience, Failure Modes & Rate Limiting', () => {
  beforeAll(async () => {
    await connectTestDb();
  });

  afterEach(async () => {
    await clearTestDb();
    jest.restoreAllMocks();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  test('handles ML service unavailability gracefully on loan submission and returns 503 on /analytics/model-info', async () => {
    process.env.ML_SERVICE_URL = 'http://127.0.0.1:59997';

    const reg = await request(app).post('/api/auth/register').send({
      name: 'Fallback User', email: 'fallback@example.com', password: 'Password123',
    });
    const token = reg.body.token;

    const applyRes = await request(app)
      .post('/api/loans/apply')
      .set('Authorization', `Bearer ${token}`)
      .send({
        income: 60000,
        coApplicantIncome: 0,
        employmentStatus: 'Salaried',
        age: 30,
        maritalStatus: 'Single',
        dependents: 0,
        gender: 'Male',
        educationLevel: 'Graduate',
        employerCategory: 'Private',
        creditScore: 710,
        existingLoans: 0,
        monthlyDebtObligations: 0,
        savings: 50000,
        collateralValue: 0,
        loanAmount: 180000,
        loanTerm: 36,
        loanPurpose: 'Personal',
        propertyArea: 'Urban',
      });

    expect(applyRes.status).toBe(201);
    expect(applyRes.body.data.status).toBe('pending_review');
    expect(applyRes.body.data.mlStatus).toBe('unavailable');
    expect(applyRes.body.data.prediction).toBeNull();

    const modelInfoRes = await request(app)
      .get('/api/analytics/model-info')
      .set('Authorization', `Bearer ${token}`);
    expect(modelInfoRes.status).toBe(503);
  });

  test('handles MongoDB connection failure cleanly', async () => {
    const exitSpy = jest.spyOn(process, 'exit').mockImplementation(() => undefined);
    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    jest.spyOn(mongoose, 'connect').mockRejectedValueOnce(new Error('Mongo connection refused'));

    await connectDB('mongodb://127.0.0.1:59998/unreachable');

    expect(errSpy).toHaveBeenCalledWith(expect.stringContaining('MongoDB Error'));
    expect(exitSpy).toHaveBeenCalledWith(1);
  });

  test('enforces auth rate limiting when enabled', async () => {
    process.env.ENABLE_RATE_LIMIT_IN_TEST = 'true';
    process.env.AUTH_RATE_LIMIT_MAX = '2';

    jest.resetModules();
    const { authLimiter } = require('../src/middleware/rateLimiter');
    const limitedApp = express();
    limitedApp.post('/test-auth', authLimiter, (_req, res) => res.json({ ok: true }));

    expect((await request(limitedApp).post('/test-auth')).status).toBe(200);
    expect((await request(limitedApp).post('/test-auth')).status).toBe(200);
    const blocked = await request(limitedApp).post('/test-auth');
    expect(blocked.status).toBe(429);

    delete process.env.ENABLE_RATE_LIMIT_IN_TEST;
    delete process.env.AUTH_RATE_LIMIT_MAX;
  });
});
