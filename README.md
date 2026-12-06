# CreditWise — Smart Loan Approval & Credit Risk Assessment Platform

> Enterprise fintech monorepo with independently structured Customer Banking Portal (`apps/customer-web`), Banking Operations Admin Console (`apps/admin-web`), Centralized Express 5 API (`services/api`), Local Scikit-learn ML Microservice (`services/ml-service`), and shared workspace packages (`packages/*`).

*No external AI/LLM APIs are used. All ML inference runs locally via Scikit-learn and FastAPI as decision support for human underwriting administrators.*

---

## Architecture Overview

| Service / App | Location | Technology | Local Port |
|---|---|---|---|
| **Customer Portal** | `apps/customer-web/` | React 19 + Vite + React Router 7 | `5173` |
| **Admin Operations Console** | `apps/admin-web/` | React 19 + Vite + Recharts | `5174` |
| **Centralized Backend API** | `services/api/` | Node.js + Express 5 + MongoDB + Mongoose | `5000` |
| **ML Risk Engine** | `services/ml-service/` | Python + FastAPI + Scikit-learn (`v2.0.0`) | `8000` |
| **Shared Packages** | `packages/*` | `@creditwise/shared-types`, `shared-utils`, `api-contracts` | Workspace |

```text
apps/customer-web (:5173) ──┐
                            ├──► services/api (:5000, /api/v1/*) ──► MongoDB (:27017)
apps/admin-web    (:5174) ──┘                 │
                                              └──► services/ml-service (:8000, internal)
```

*(Legacy compatibility directories `frontend/`, `backend/`, and `ml-service/` remain preserved alongside the refactored enterprise workspace.)*

---

## Monorepo Structure

```text
Loan_Approval_Platform/
├── apps/
│   ├── customer-web/          # Independent Customer Portal (React 19 + Vite, :5173)
│   └── admin-web/             # Independent Banking Ops Admin Console (React 19 + Vite + Recharts, :5174)
├── services/
│   ├── api/                   # Centralized Express 5 API (:5000, /api/v1/* + legacy /api/*)
│   │   ├── seed.js            # Seeds default local admin account
│   │   ├── tests/             # Jest + Supertest RBAC, workflow, contract & resilience tests
│   │   └── src/               # config, middleware, modules, services, repositories, validators, utils
│   └── ml-service/            # Local FastAPI + Scikit-learn risk inference & training service (:8000)
├── packages/
│   ├── shared-types/          # Canonical domain enums & statuses (@creditwise/shared-types)
│   ├── shared-utils/          # Shared design tokens, formatting, DTI/EMI preview, API client
│   └── api-contracts/         # Versioned /api/v1/* endpoint map & upload validation constraints
├── tests/                     # Playwright E2E, k6 load testing, and cross-service scripts
└── docs/                      # Architecture, API, Database Schema, Workflow & Testing docs
```

---

## Independent Portals & Capabilities

### Customer Banking Portal (`apps/customer-web`)
- **Authentication**: Landing page (`/`), Registration (`/register`), Customer Login (`/login`), Forgot & Reset Password (`/forgot-password`) with `cw_customer_token` session isolation.
- **Dashboard & Tracking**: KPIs (`Total`, `Pending`, `Approved`, `Rejected`), recent activity, live application status timeline (`/status`), full history (`/history`), and application details (`/applications/:id`).
- **4-Step Loan Application (`/apply`)**: Personal info, Employment & Income (enforces `Unemployed` employer rules), Credit/Debt & Assets, Loan Request & Review with live DTI/EMI preview and `X-Idempotency-Key` duplicate prevention.
- **Document Submission & Clarifications**: Verified file upload (`/documents`, PDF/PNG/JPG ≤ 5 MB with magic-byte & IDOR validation) and info-request responses.
- **Account & Support**: Notifications center (`/notifications`), Profile & Settings (`/profile`), Help & Support (`/support`), and accessible 404 / Error Boundaries.

### Admin Operations Console (`apps/admin-web`)
- **Enterprise Shell**: Persistent collapsible slate sidebar, global underwriting search bar, automatic JWT expiry enforcement (`cw_admin_token`), and dedicated `/login`.
- **Executive Dashboard (`/`)**: Portfolio KPIs, monthly approval/rejection chart, ML risk distribution, and recent administrative activity log.
- **Loan Underwriting (`/underwriting`, `/underwriting/:id`)**: Server-side search, multi-filter (`status`, `riskLevel`, `minAmount`, `maxAmount`), sorting, pagination, Random Forest feature importances, document downloads, decision history, and mandatory-reason Decision Management (`approved`, `rejected`, `info_requested`, `under_review`).
- **Applicant Management (`/applicants`)**: Borrower search, application history viewer, and account Enable/Disable with mandatory audit reason.
- **Analytics & Fairness (`/analytics`)**: Monthly trends, DTI/loan/credit distributions, ML performance telemetry, property-area fairness monitoring, and audited CSV/JSON exports.
- **Immutable Audit Logs (`/audit-logs`)**: Read-only ledger protected by Mongoose update/delete middleware hooks.
- **System Settings (`/settings`)**: Service health (`API`, `MongoDB`, `ML Engine`), model calibration metadata, role/permission matrix, notification & threshold settings, and admin provisioning.

---

## Backend API Boundaries (`services/api`)

| Prefix | Scope |
|---|---|
| `/api/v1/auth` | Registration (`role` locked to `user`), Customer login, Admin login, Forgot/Reset password, `me`, `logout` |
| `/api/v1/customers` | Customer profile view/update, customer dashboard summary, customer notifications |
| `/api/v1/applications` & `/api/v1/loans` | Loan submission, list own applications, detail (`IDOR` protected), info responses, document upload/download |
| `/api/v1/underwriting` | Admin queue filtering/pagination, underwriting dossier, mandatory-reason decisions, document downloads |
| `/api/v1/admin` | Executive dashboard, applicant management, account enable/disable, admin creation |
| `/api/v1/analytics` | Portfolio distributions, fairness monitoring, audited CSV/JSON export, ML `/model-info` |
| `/api/v1/audit-logs` | Read-only immutable compliance logs |
| `/api/v1/notifications` | User in-app notifications and admin email logs |
| `/api/v1/system` | Multi-service health status, ML metadata, persistent platform settings |

*(Legacy `/api/auth`, `/api/loans`, `/api/admin`, `/api/analytics`, and `/api/notifications` aliases are also mounted for backwards compatibility.)*

---

## Local Development Setup

### 1. Install Dependencies
```bash
npm install
cd services/ml-service && pip install -r requirements.txt
```

### 2. Configure Environment
Copy `.env.example` and configure `services/api/.env`:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/creditwise
JWT_SECRET=replace-with-strong-secret
ML_SERVICE_URL=http://localhost:8000
CLIENT_URL=http://localhost:5173
ADMIN_CLIENT_URL=http://localhost:5174
```

### 3. Seed Default Admin Account
```bash
cd services/api && node seed.js
```
Seeds the local administrator account (`admin@creditwise.com` / `Admin@123`). In local development mode, `http://localhost:5174/login` also provides a dev-only `"Fill Seeded Dev Admin"` helper button (automatically stripped from production builds).

### 4. Run All Services Locally
```bash
# Terminal 1 — Local ML Microservice (:8000)
npm run dev:ml

# Terminal 2 — Centralized API (:5000)
npm run dev:api


# Terminal 3 — Customer Portal (:5173)
npm run dev:customer

# Terminal 4 — Admin Operations Console (:5174)
npm run dev:admin
```

- **Customer Signup / Login**: `http://localhost:5173/register` & `http://localhost:5173/login`
- **Admin Operations Login**: `http://localhost:5174/login`

---

## ML Pipeline & Security Controls

- **Local Scikit-learn Pipeline (`services/ml-service`, `v2.0.0`)**: Trained on `dataset/loan_data.csv` (`1,000` raw synthetic rows / `950` labeled samples). Uses a leak-free `ColumnTransformer` + `CalibratedClassifierCV` (`Random Forest`, held-out ROC-AUC `0.9821`, accuracy `0.9263`, Brier `0.0467`) with `Gender` and `Marital_Status` excluded from inference features and audited via parity checks.
- **Decision Support Only**: All applications enter `pending_review`; ML predictions never auto-approve or auto-decline applications, and the ML service is never exposed directly to browser clients.
- **Security & Immutability**: Separate `cw_customer_token` and `cw_admin_token` storage, server-enforced RBAC, IDOR checks, `X-Idempotency-Key` duplicate prevention, magic-byte + MIME + 5 MB document validation, and Mongoose middleware blocking `AdminLog` updates or deletions.

---

## Verification Commands & Latest Observed Results

```bash
npm run test:api
npm run test:customer
npm run test:admin
npm run test:ml
```

- **Backend API (`services/api`)**: `4/4` Jest + Supertest suites passed (`16/16` tests covering RBAC, password reset, magic-byte upload validation, IDOR protection, immutable `AdminLog` enforcement, underwriting, analytics export, and ML fallback), `76.04%` statements / `78.07%` lines.
- **Customer Portal (`apps/customer-web`)**: `2/2` Vitest suites passed (`6/6` tests), `80.64%` statements/lines, ESLint clean, Vite production build succeeded.
- **Admin Console (`apps/admin-web`)**: `1/1` Vitest suite passed (`4/4` tests), `76.44%` statements/lines, ESLint clean, Vite production build succeeded (`2.07s`).
- **ML Service (`services/ml-service`)**: `10/10` Pytest tests passed (`Random Forest v2.0.0`, held-out ROC-AUC `0.9821`).
- **Live Integration**: Verified live `customer-web (:5173) -> api (:5000)`, `admin-web (:5174) -> api (:5000) -> ml-service (:8000) + MongoDB (:27017)`, and seeded `POST /api/v1/auth/admin/login` (`HTTP 200`).

---

## License

MIT © 2026 Arjun Kumar Gond
