# CreditWise — Smart Loan Approval & Credit Risk Assessment Platform

> **Enterprise Fintech Digital Lending & Underwriting Platform** architected as three focused application modules: **Customer Banking Portal** (`frontend/`), **Admin Operations Console** (`admin/`), and **Centralized Backend API with Embedded ML Inference** (`backend/`).

All credit risk scoring executes locally through Scikit-learn (`backend/ml/`) strictly as **decision support** for licensed human underwriters—no external AI/LLM APIs are used, and applications are never auto-approved or auto-rejected without human review.

---

## Live Production Deployments & Demo Access

| Service | Platform | Live URL |
|---|---|---|
| **Customer Banking Portal** (`frontend/`) | Vercel | https://loan-approval-platformuser.vercel.app |
| **Admin Operations Console** (`admin/`) | Netlify | https://creditwise-admin.netlify.app |
| **Backend API & Embedded ML** (`backend/`) | Render (Docker) | https://creditwise-backend-qniz.onrender.com |
| **API & ML Health Check** | Render | https://creditwise-backend-qniz.onrender.com/api/v1/system/health |

### Seeded Administrator Credentials
Use these credentials on the **Admin Operations Console** ([`https://creditwise-admin.netlify.app/login`](https://creditwise-admin.netlify.app/login)):
- **Email:** `admin@creditwise.com`
- **Password:** `Admin@123` *(change after first login)*

> **Note:** The backend runs on Render's Free tier and spins down during inactivity; the first API request after idle periods may take ~50 seconds to wake up.

---

## Table of Contents

- [Live Production Deployments & Demo Access](#live-production-deployments--demo-access)
- [System Architecture](#system-architecture)
- [End-to-End Working Process](#end-to-end-working-process)
- [UI/UX Design System](#uiux-design-system)
- [Project Structure](#project-structure)
- [Security & Governance Controls](#security--governance-controls)
- [API Endpoints Overview](#api-endpoints-overview)
- [Local Setup & Running](#local-setup--running)
- [Testing, Linting & Production Builds](#testing-linting--production-builds)
- [Further Documentation](#further-documentation)

---

## System Architecture

```text
+--------------------------------------+      +--------------------------------------+
|          Customer Portal             |      |       Admin Operations Console       |
|       React 19 + Vite (:5173)        |      |  React 19 + Vite + Recharts (:5174)  |
|   Token: localStorage cw_customer    |      |     Token: localStorage cw_admin     |
+------------------+-------------------+      +-------------------+------------------+
                   |  HTTP /api/* proxy                           |  HTTP /api/* proxy
                   +----------------------+-----------------------+
                                          v
              +-------------------------------------------------------+
              |         Centralized Backend API (backend/:5000)       |
              |              Node.js + Express 5 (/api/v1/*)          |
              |                                                       |
              |  Middleware: Helmet -> CORS -> JSON (1MB) ->          |
              |    NoSQL Sanitize -> Rate Limiter -> JWT RBAC         |
              |                                                       |
              |  Domain Modules:                                      |
              |    auth | customers | loan | admin | underwriting |   |
              |    analytics | notification | system                  |
              +-----------+-------------------------------+-----------+
                          |                               |
          Mongoose ODM    |                               | Stdio JSON IPC
        (MongoDB :27017)  v                               v (Persistent Child Process)
              +-----------------------+       +-----------------------------------+
              |       MongoDB         |       |       Embedded ML Engine          |
              |                       |       |     backend/ml/ml_bridge.py       |
              |  - users              |       |  Scikit-learn Random Forest       |
              |  - loanapplications   |       |  v2.0.0 (CalibratedClassifierCV)  |
              |  - predictionresults  |       |  + Optional HTTP URL Fallback     |
              |  - notifications      |       +-----------------------------------+
              |  - emaillogs          |
              |  - adminlogs (append) |       +-----------------------------------+
              |  - systemsettings     |       |  Private Document Vault           |
              +-----------------------+       |  backend/uploads/ (PDF/PNG/JPG)   |
                                              +-----------------------------------+
```

### Architectural Highlights

1. **Single Centralized API (`backend/`)**: Both `frontend/` and `admin/` proxy `/api` requests to the unified Express 5 server at `http://localhost:5000`, sharing a consistent set of API contracts (`src/config/contracts.js` / `src/shared/contracts.js`).
2. **Persistent Embedded ML Bridge (`mlServiceClient.js` -> `ml_bridge.py`)**: By default (`ML_ENGINE_URL=embedded`), Node.js lazily spawns and communicates with a persistent Python 3 worker over line-delimited JSON stdin/stdout (`health`, `model-info`, `predict`). Graceful cleanup runs on `SIGTERM`/`SIGINT`, with optional `http(s)://...` override supported when an external ML host is configured.
3. **Resilient Fallbacks**: If ML artifacts are absent or the worker times out (`>= 10s`), loan applications are still persisted cleanly with `mlStatus: 'unavailable'` so human underwriters never lose submissions.
4. **Role & Session Isolation**: Customer routes and Admin routes enforce distinct JWT RBAC roles and isolated browser storage keys (`cw_customer_token` vs. `cw_admin_token`).

---

## End-to-End Working Process

### Stage 1 — Onboarding & Authentication
- Borrowers register or sign in at `frontend/` (`/register`, `/login`) or recover access via time-limited hashed reset tokens (`/forgot-password`), receiving a scoped `user` JWT stored under `cw_customer_token`.
- Operations staff authenticate exclusively via `admin/` (`/login`) hitting `/api/v1/auth/admin/login`, receiving an `admin` JWT stored under `cw_admin_token`. Customer tokens attempting admin or underwriting endpoints are rejected with HTTP `403`.

### Stage 2 — Guided 4-Step Loan Application & Affordability Preview
- Inside `/apply`, borrowers move through four validated steps:
  1. **Personal Information** (age, demographics collected solely for fairness auditing, education, property area)
  2. **Employment & Income** (employment status, conditional employer category auto-locked when `Unemployed`, monthly income, co-applicant income)
  3. **Obligations & Assets** (credit score with standing indicator, existing loans, monthly debt obligations, savings, collateral)
  4. **Loan Details & Review** (requested loan amount, term `1–360` months, loan purpose, full pre-submission review summary)
- A sticky **Live Affordability Preview** panel computes estimated monthly EMI (`10.5%` reference rate) and projected Debt-to-Income (`DTI`) ratio in real time against the `<= 35%` underwriting benchmark.

### Stage 3 — Idempotent Submission & Authoritative Server Calculation
- Submission attaches an `X-Idempotency-Key` header so duplicate clicks or retries never create duplicate records.
- On the backend, Express validators validate every field and the finance engine (`backend/src/utils/finance.js`) **recomputes authoritative DTI server-side**, ignoring any client-supplied DTI values.
- The record enters MongoDB with `status: 'pending_review'`.

### Stage 4 — Embedded ML Risk Scoring & Explainability
- Backend dispatches numeric & employment/loan features (excluding protected attributes such as `gender` and `maritalStatus`) to `backend/ml/ml_bridge.py`.
- The calibrated **Random Forest (`v2.0.0`)** pipeline returns:
  - `prediction` (`Approved` / `Rejected` signal)
  - Calibrated `confidence` / `approvalProbability`
  - `riskLevel` (`Low Risk`, `Moderate Risk`, `High Risk`)
  - `topFeatureImportances`, positive indicators (`reasons`), and flagged signals (`riskFactors`)
- Outputs are persisted cleanly to `PredictionResult` and attached to `LoanApplication` without finalizing the loan.

### Stage 5 — Protected Document Vault
- Borrowers upload verification files (`income_proof`, collateral, identity documents) in `/documents` (`PDF`, `PNG`, `JPG <= 5 MB`).
- Multer + magic-byte file signature verification inspect uploads before storing them under `backend/uploads/`. Downloads are strictly scoped to the owning customer or authenticated `admin` staff.

### Stage 6 — Human Underwriting Review & Immutable Audit Ledger
- Administrators inspect incoming applications in `/underwriting` (with tabs, search, risk filters, amount ranges, column sorting, and pagination) and open individual dossiers at `/underwriting/:id`.
- Each dossier cleanly separates **Applicant Financial Profile**, **ML Risk Decision Support** (feature importances & risk flags), **Uploaded Documents**, and **Immutable Decision History**.
- Administrators take human-final actions (**Approve**, **Reject**, **Request Info**, or **Move to Under Review**) inside a confirmation modal requiring a mandatory written decision rationale (`>= 5` characters).
- Every decision:
  1. Updates `LoanApplication.status` (and triggers an automatic return to `pending_review` if an applicant replies to an `info_requested` inquiry).
  2. Creates an in-app `Notification` and records an `EmailLog` notification alert.
  3. Appends an immutable entry to `AdminLog` (`updateOne`/`deleteMany`/etc. blocked by Mongoose pre-hooks).

### Stage 7 — Executive Analytics, Fairness Monitoring & System Governance
- **Executive Dashboard (`/`)** & **Analytics (`/analytics`)** aggregate live MongoDB metrics (approval rates, average loan amount, monthly submission trends, DTI & amount buckets, fairness parity comparison by property area, and offline holdout model validation metrics from `backend/ml/models/model_metadata.json`) rendered with Recharts and exportable via audited CSV/JSON reports.
- **System Settings (`/settings`)** monitors live Express/MongoDB + embedded ML health telemetry, configures manual review thresholds/banners/email toggles, and provisions new admin accounts.

---

## UI/UX Design System

Both React applications share a unified enterprise fintech design language inspired by modern banking operations consoles:

| Token | Value | Usage |
|---|---|---|
| Primary Ink / Institutional Dark | `#101828` | Primary headings, admin sidebar, high-contrast pills |
| Secondary Charcoal | `#344054` | Form labels, secondary controls, table content |
| Interactive Blue | `#2563EB` | Primary buttons, focus rings, active nav states, trend lines |
| App Canvas | `#F8FAFC` | Main workspace background |
| Card Surface | `#FFFFFF` | Elevated cards (`12px–16px` radius) |
| Structural Border | `#E4E7EC` | Hairline dividers, inputs, table frames |
| Semantic Success / Warning / Danger | `#12B76A` / `#F79009` / `#F04438` | Status badges, DTI meters, risk tier signals |
| Typography | `Inter` + `JetBrains Mono` | Tabular numerals (`tabular-nums`) for all currency, DTI & IDs |

---

## Project Structure

```text
Loan_Approval_Platform/
├── frontend/                   # Customer Banking Portal (React 19 + Vite, :5173)
│   ├── src/
│   │   ├── app/                # Root router (App.jsx) & entry point (main.jsx)
│   │   ├── components/         # Button, Card, DataTable, FormField, Logo, Modal, ProgressStepper, Timeline, StatusBadge, NotificationBell, Skeleton, EmptyState, ErrorState
│   │   ├── hooks/              # Customer AuthProvider, useAuth, useAsyncData
│   │   ├── layouts/            # Responsive CustomerLayout sidebar + topbar breadcrumbs
│   │   ├── pages/              # LandingPage, LoginPage, RegisterPage, ForgotPasswordPage, DashboardPage, ApplyPage, StatusTrackingPage, HistoryPage, ApplicationDetailsPage, DocumentSubmissionPage, NotificationsPage, ProfilePage, HelpSupportPage, NotFoundPage
│   │   ├── routes/             # Customer-scoped ProtectedRoute & GuestRoute
│   │   ├── services/           # Axios client (cw_customer_token) & health ping
│   │   ├── shared/             # Design tokens, component primitives CSS, endpoints, enums, types, utils
│   │   ├── styles/             # Customer portal & split-login responsive stylesheet
│   │   └── test/               # Vitest + React Testing Library suites
│   ├── eslint.config.js
│   ├── vite.config.js          # Proxies /api -> http://localhost:5000
│   └── vitest.config.js
│
├── admin/                      # Admin Operations Console (React 19 + Vite + Recharts, :5174)
│   ├── src/
│   │   ├── app/                # Root Admin router (App.jsx) & entry point (main.jsx)
│   │   ├── components/         # ConfirmDialog, Modal, Card, DataTable, FormField, Breadcrumb, Timeline, Logo, StatusBadge, Skeleton, EmptyState, ErrorState
│   │   ├── hooks/              # Admin AuthProvider (JWT timeout handling) & useAsyncData
│   │   ├── layouts/            # Collapsible #101828 sidebar, search bar, queue popover, profile menu
│   │   ├── pages/              # AdminLoginPage, ExecutiveDashboardPage, UnderwritingListPage, UnderwritingDetailPage, ApplicantsPage, AnalyticsPage, AuditLogsPage, SystemSettingsPage
│   │   ├── routes/             # Admin-only ProtectedRoute & GuestRoute
│   │   ├── services/           # Axios client (cw_admin_token)
│   │   ├── shared/             # Design tokens, component primitives CSS, endpoints, enums, types, utils
│   │   ├── styles/             # Admin operations shell styles
│   │   └── test/               # Vitest + React Testing Library suites
│   ├── eslint.config.js
│   ├── vite.config.js          # Proxies /api -> http://localhost:5000
│   └── vitest.config.js
│
├── backend/                    # Centralized Node.js + Express 5 API + Embedded ML (:5000)
│   ├── ml/                     # Scikit-learn ML module (ml_bridge.py, training/, preprocessing/, schemas/, services/, models/, tests/)
│   ├── src/
│   │   ├── config/             # Environment loader, Mongoose connection, shared API contracts
│   │   ├── middleware/         # JWT RBAC, rateLimiter, sanitize, upload (Multer + magic bytes), validate, errorHandler
│   │   ├── modules/            # auth, customers, loan, admin (+ underwriting & audit logs), analytics, notification, system
│   │   ├── repositories/       # Consolidated repository exports
│   │   ├── services/           # mlServiceClient.js (persistent Python worker + HTTP override)
│   │   ├── utils/              # AppError, DTI finance calculator, email dispatcher, regex security
│   │   ├── validators/         # Consolidated validator exports
│   │   ├── app.js              # Express app mounting /api/v1/* and legacy /api/* aliases
│   │   └── server.js           # HTTP startup & graceful ML child shutdown
│   ├── tests/                  # Jest + Supertest RBAC, workflow, contracts, failure resilience & embedded ML tests
│   ├── jest.config.js
│   └── seed.js                 # Seeds local admin account (admin@creditwise.com)
│
├── docs/                       # Architecture, API, Database Schema, Workflow & Testing guides
├── tests/                      # Playwright E2E & k6 load test specs
├── package.json                # npm workspaces: ["frontend", "admin", "backend"]
└── README.md
```

---

## Security & Governance Controls

- **Dual Session & Role Separation**: Customer JWTs (`user`) and Administrator JWTs (`admin`) live in separate storage keys and are enforced server-side via middleware.
- **Input Hardening**: Helmet headers, strict CORS origin checking, Express `1mb` JSON payload caps, `express-validator` schemas, regex escaping, and NoSQL query operator sanitization (`sanitize.js`).
- **Rate Limiting**: Tiered route limiters on authentication endpoints and API traffic.
- **File Upload Safety**: Strictly allows `PDF`, `PNG`, and `JPG` files up to `5 MB` validated by both extension/MIME and magic-byte inspection.
- **Idempotency & Integrity**: Duplicate submission prevention via `X-Idempotency-Key`; server-only calculation of authoritative DTI.
- **Immutable Audit Trail**: `AdminLog` blocks updates and deletions at the Mongoose schema middleware layer.

---

## API Endpoints Overview

All routes are served under `/api/v1/*` (with `/api/*` aliases mounted in `backend/src/app.js`):

- **Auth**: `POST /auth/register`, `POST /auth/login`, `POST /auth/admin/login`, `POST /auth/forgot-password`, `POST /auth/reset-password`
- **Customers**: `GET /customers/me/dashboard`, `GET /customers/me/notifications`, `PATCH /customers/me/profile`
- **Loan Applications**: `POST /applications`, `GET /applications`, `GET /applications/:id`, `POST /applications/:id/respond`, `POST /applications/:id/documents`, `GET /applications/:id/documents/:docId`
- **Underwriting & Admin**: `GET /admin/dashboard`, `GET /underwriting/applications`, `GET /underwriting/applications/:id`, `PATCH /underwriting/applications/:id/decision`, `GET /underwriting/applications/:id/documents/:docId`, `GET /admin/users`, `GET /admin/applicants/:id`, `PATCH /admin/users/:id/status`, `POST /admin/users/admin`, `GET /audit-logs`
- **Analytics & System**: `GET /analytics`, `GET /analytics/export`, `GET /analytics/model-info`, `GET /system/health`, `GET /system/settings`, `PATCH /system/settings`

---

## Local Setup & Running

### Prerequisites
- **Node.js** `>= 18.0.0` & **npm** `>= 9.0.0`
- **Python** `>= 3.10` with `backend/ml/requirements.txt` installed
- **MongoDB** running locally (`mongodb://127.0.0.1:27017/creditwise`)

### 1. Install Dependencies
```bash
npm install
cd backend/ml && pip install -r requirements.txt
```

### 2. Configure Environment & Seed Admin
Ensure MongoDB is running and configure `backend/.env` based on `backend/.env.example`, then seed the local admin account:
```bash
cd backend && node seed.js
```
Default seeded local admin credentials: `admin@creditwise.com` / `Admin@123`.

### 3. Start All Three Modules
Run each module in its own terminal from the repository root:
```bash
# Terminal 1 — Centralized Backend API + Embedded ML Worker (:5000)
npm run dev:backend

# Terminal 2 — Customer Banking Portal (:5173)
npm run dev:frontend

# Terminal 3 — Admin Operations Console (:5174)
npm run dev:admin
```

- **Customer Portal**: `http://localhost:5173`
- **Admin Operations Console**: `http://localhost:5174/login`
- **Backend Health Endpoint**: `http://localhost:5000/api/v1/system/health`

---

## Testing, Linting & Production Builds

```bash
# Backend API integration, security & embedded ML tests
npm run test:backend
npm run test:ml

# Customer frontend tests, ESLint & Vite production build
npm run test:frontend
npm run lint:frontend
npm run build:frontend

# Admin dashboard tests, ESLint & Vite production build
npm run test:admin
npm run lint:admin
npm run build:admin
```

---

## Further Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Detailed technical architecture notes
- [docs/PROJECT_WORKFLOW.md](docs/PROJECT_WORKFLOW.md) — Workflow diagrams & operational lifecycle
- [docs/API.md](docs/API.md) — Request/response specifications
- [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) — MongoDB collections, indexes & immutability rules
- [docs/FOLDER_STRUCTURE.md](docs/FOLDER_STRUCTURE.md) — Module directory conventions
- [docs/testing-strategy.md](docs/testing-strategy.md) — Unit, integration, ML, E2E & load testing strategy
