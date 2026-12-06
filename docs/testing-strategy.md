# Testing & Security Strategy

## 1. Test Pyramid & Tooling

| Layer | Tools | Location | Purpose |
|---|---|---|---|
| **Frontend Unit & Component** | Vitest + React Testing Library + jsdom | `frontend/src/test/` | UI components, form validation, DTI preview, route guards, mandatory admin reason modal |
| **Backend Integration & Security** | Jest + Supertest + `mongodb-memory-server` | `backend/tests/` | Auth/RBAC, expired JWT, IDOR, NoSQL injection, rate limiting, server DTI, ML failure handling, DB failure, duplicate requests, complete workflow |
| **ML Pipeline & API** | Pytest + FastAPI `TestClient` + `pytest-cov` | `ml-service/tests/` | Leak-free preprocessing, sensitive attribute exclusion, 4-model training, calibration, fairness audit, `422` validation, `503` missing artifacts |
| **End-to-End (E2E)** | Playwright | `tests/e2e/` | Browser-level registration, 18-field application, risk result, admin portal login |
| **Security Scanning** | OWASP ZAP Baseline | `security/owasp-zap-baseline.sh` | Automated passive DAST checks against running API & web app |
| **Load & Performance** | k6 | `tests/performance/k6-load-test.js` | Latency p95 `< 800ms` & error rate `< 2%` under concurrent virtual users |

## 2. Commands

```bash
# ML Service tests + coverage
cd ml-service && python3 -m pytest -v --cov=api --cov=preprocessing --cov=services --cov=schemas --cov=training --cov-report=term-missing

# Backend tests + coverage
cd backend && npm run test:coverage

# Frontend tests + coverage
cd frontend && npm run test:coverage

# Playwright E2E (requires running 3-service stack)
npx playwright test --config=tests/e2e/playwright.config.js

# k6 Load Test (requires k6 CLI and running stack)
k6 run tests/performance/k6-load-test.js

# OWASP ZAP Baseline (requires Docker and running stack)
bash security/owasp-zap-baseline.sh
```
