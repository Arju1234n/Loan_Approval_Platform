# Architecture

```mermaid
flowchart LR
  Customer["Customer Frontend (frontend/, :5173)"] -->|"Proxy /api -> :5000"| API["Centralized Express 5 API (backend/, :5000)"]
  Admin["Admin Dashboard (admin/, :5174)"] -->|"Proxy /api -> :5000"| API
  API --> Auth["Auth & Customers Module"]
  API --> Loan["Loans, Applications & Document Upload"]
  API --> AdminMod["Admin, Underwriting & Immutable Audit Logs"]
  API --> Analytics["Analytics, Fairness & System Telemetry"]
  API --> MLBridge["Modular ML Client (backend/ml/ml_bridge.py)"]
  MLBridge --> Model["Calibrated Random Forest v2.0.0 Artifacts"]
  API --> Mongo["MongoDB (:27017 / Atlas)"]
  API --> Mail["Nodemailer SMTP"]
```

## Module Boundaries

1. **Customer Frontend (`frontend/`, port `5173`)**: Self-contained React 19 + Vite application with `cw_customer_token` session isolation, shared design tokens (`src/shared/`), split-screen auth, 4-step loan wizard, live DTI/EMI preview, status tracking, and document submission.
2. **Admin Dashboard (`admin/`, port `5174`)**: Self-contained React 19 + Vite + Recharts banking operations console with collapsible sidebar, executive analytics, underwriting dossier inspection, applicant management, immutable audit logs, and system health/settings.
3. **Backend API (`backend/`, port `5000`)**: Centralized Node.js + Express 5 REST API (`/api/v1/*` and backwards-compatible `/api/*` aliases) with embedded modular Scikit-learn ML inference (`backend/ml/`), MongoDB/Mongoose persistence, JWT RBAC, and server-authoritative financial calculations.
