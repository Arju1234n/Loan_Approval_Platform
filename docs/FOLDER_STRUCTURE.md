# Folder Structure

```text
Loan_Approval_Platform/
├── frontend/                  # Customer-facing React 19 + Vite portal
│   └── src/
│       ├── app/
│       ├── components/
│       ├── hooks/
│       ├── layouts/
│       ├── pages/
│       ├── routes/
│       ├── services/
│       ├── shared/
│       ├── styles/
│       └── test/
├── admin/                     # Enterprise Admin Dashboard React 19 + Vite app
│   └── src/
│       ├── app/
│       ├── components/
│       ├── hooks/
│       ├── layouts/
│       ├── pages/
│       ├── routes/
│       ├── services/
│       ├── shared/
│       ├── styles/
│       └── test/
├── backend/                   # Centralized Express 5 API + modular Scikit-learn ML
│   ├── ml/                    # Models, preprocessing, training, bridge, pytest tests
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── modules/
│   │   ├── repositories/
│   │   ├── services/
│   │   ├── utils/
│   │   └── validators/
│   └── tests/
├── tests/                     # Playwright E2E & k6 load test scripts
├── docs/                      # Architecture, API, Database Schema & Testing docs
└── package.json               # Root workspace configuration ["frontend", "admin", "backend"]
```
