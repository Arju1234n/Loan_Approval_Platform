const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const User = require('../src/modules/auth/model/User');
const { connectTestDb, clearTestDb, disconnectTestDb } = require('./helpers/dbHelper');

beforeAll(async () => {
  await connectTestDb();
});

afterEach(async () => {
  await clearTestDb();
});

afterAll(async () => {
  await disconnectTestDb();
});

describe('Authentication & Authorization Security', () => {
  test('registers user, forces role=user even if admin requested, and allows valid login', async () => {
    const regRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Alice Applicant',
        email: 'alice@example.com',
        password: 'Password123',
        role: 'admin',
      });

    expect(regRes.status).toBe(201);
    expect(regRes.body.success).toBe(true);
    expect(regRes.body.token).toBeTruthy();
    expect(regRes.body.user.role).toBe('user');
    expect(regRes.body.user.password).toBeUndefined();

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alice@example.com', password: 'Password123' });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.token).toBeTruthy();
    expect(loginRes.body.user.role).toBe('user');

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.token}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.user.email).toBe('alice@example.com');
  });

  test('rejects invalid login credentials with 401 and blocks NoSQL operator injection', async () => {
    await User.create({
      name: 'Bob',
      email: 'bob@example.com',
      password: 'Password123',
      role: 'user',
    });

    const badPass = await request(app)
      .post('/api/auth/login')
      .send({ email: 'bob@example.com', password: 'WrongPassword' });
    expect(badPass.status).toBe(401);

    const nosqlAttempt = await request(app)
      .post('/api/auth/login')
      .send({ email: { $gt: '' }, password: { $ne: '' } });
    expect(nosqlAttempt.status).toBe(422);
  });

  test('rejects expired JWT tokens with 401', async () => {
    const user = await User.create({
      name: 'Expired User',
      email: 'expired@example.com',
      password: 'Password123',
    });

    const expiredToken = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: -10 },
    );

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/invalid or expired/i);
  });

  test('blocks standard user from admin login and admin-only endpoints (403)', async () => {
    const regRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Regular User',
        email: 'user@example.com',
        password: 'Password123',
      });

    const userToken = regRes.body.token;

    const adminPortalAttempt = await request(app)
      .post('/api/auth/admin/login')
      .send({ email: 'user@example.com', password: 'Password123' });
    expect(adminPortalAttempt.status).toBe(403);

    const adminDashRes = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${userToken}`);
    expect(adminDashRes.status).toBe(403);

    const analyticsRes = await request(app)
      .get('/api/analytics')
      .set('Authorization', `Bearer ${userToken}`);
    expect(analyticsRes.status).toBe(403);
  });

  test('allows seeded admin login via /api/auth/admin/login and blocks admin on user /api/auth/login', async () => {
    await User.create({
      name: 'Admin',
      email: 'admin@creditwise.com',
      password: 'AdminPassword123',
      role: 'admin',
    });

    const userLoginAttempt = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@creditwise.com', password: 'AdminPassword123' });
    expect(userLoginAttempt.status).toBe(403);

    const res = await request(app)
      .post('/api/auth/admin/login')
      .send({ email: 'admin@creditwise.com', password: 'AdminPassword123' });

    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe('admin');
    expect(res.body.token).toBeTruthy();
  });

  test('blocks unauthorized CORS origins', async () => {
    const res = await request(app)
      .get('/health')
      .set('Origin', 'https://evil-untrusted-site.example');

    expect(res.status).toBe(403);
  });
});
