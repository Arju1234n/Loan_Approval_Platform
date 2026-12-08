# Testing & Security Strategy

## 1. Test Pyramid & Tooling

| Layer | Tools | Location | Purpose |
|---|---|---|---|
| **Customer Frontend Unit & Component** | Vitest + React Testing Library + jsdom | `frontend/src/test/` | UI components, form validation, DTI preview, route guards |
| **Admin Dashboard Unit & Component** | Vitest + React Testing Library + jsdom | `admin/src/test/` | Admin login, dashboard charts, underwriting queue, mandatory decision confirmation |
| **Backend Integration & Security** | Jest + Supertest + `mongodb-memory-server` | `backend/tests/` | Auth/RBAC, expired JWT, IDOR, NoSQL injection, rate limiting, server DTI, embedded ML inference, failure resilience, complete workflow |
| **ML Pipeline & Bridge** | Pytest + FastAPI `TestClient` + `pytest-cov` | `backend/ml/tests/` | Leak-free preprocessing, sensitive attribute exclusion, 4-model training, calibration, fairness audit, `422` validation, `503` missing artifacts |
| **End-to-End (E2E)** | Playwright | `tests/e2e/` | Browser-level registration, 18-field application, risk result, admin portal login |
| **Load & Performance** | k6 | `tests/performance/k6-load-test.js` | Latency p95 `< 800ms` & error rate `< 2%` under concurrent virtual users |

## 2. Commands

```bash
# ML module tests + coverage
cd backend && npm run test:ml

# Backend tests + coverage
cd backend && npm run test:coverage

# Customer frontend tests + coverage
cd frontend && npm run test:coverage

# Admin dashboard tests + coverage
cd admin && npm run test:coverage

# Playwright E2E (requires running backend, frontend, and admin apps)
npx playwright test --config=tests/e2e/playwright.config.js

# k6 Load Test (requires k6 CLI and running stack)
k6 run tests/performance/k6-load-test.js
```
