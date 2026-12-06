# Folder Structure

```
Loan_Approval_Platform/
├── .env.example                           # Root Docker Compose env template
├── .gitignore
├── docker-compose.yml                     # Local multi-service orchestration
├── package.json                           # Monorepo workspace scripts
├── render.yaml                            # Preserved Render deployment spec
├── README.md
│
├── frontend/                              # React 19 + Vite (port 5173)
│   ├── .dockerignore
│   ├── .env.example
│   ├── .gitignore
│   ├── Dockerfile                         # Multi-stage (development & nginx production)
│   ├── nginx.conf                         # SPA routing + /api proxy to backend:5000
│   ├── index.html
│   ├── package.json
│   ├── vercel.json                        # Preserved Vercel deployment config
│   ├── vite.config.js                     # Dev proxy -> VITE_PROXY_TARGET (localhost:5000)
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── components/
│       │   └── PageLoader.jsx
│       ├── hooks/
│       │   └── useAuth.jsx
│       ├── layouts/
│       │   ├── AppShell.jsx
│       │   └── AppShell.css
│       ├── routes/
│       │   ├── ProtectedRoute.jsx
│       │   └── GuestRoute.jsx
│       ├── services/
│       │   ├── api.js
│       │   └── wakeup.js
│       ├── utils/
│       │   ├── env.js
│       │   └── format.js
│       └── features/
│           ├── auth/pages/                # LoginPage, AdminLoginPage, RegisterPage
│           ├── dashboard/pages/           # HomePage
│           ├── loan/pages/                # ApplyPage, ResultPage, HistoryPage
│           ├── admin/pages/               # AdminDashboard
│           ├── analytics/pages/           # AnalyticsPage
│           └── profile/pages/             # ProfilePage
│
├── backend/                               # Node.js + Express (port 5000)
│   ├── .dockerignore
│   ├── .env.example
│   ├── .gitignore
│   ├── Dockerfile
│   ├── package.json
│   ├── seed.js
│   ├── tests/
│   └── src/
│       ├── server.js                      # Env validation + MongoDB connect + HTTP listen (:5000)
│       ├── app.js                         # Express setup, CORS, routes, error handler
│       ├── config/
│       │   ├── env.js                     # Centralized env parsing & validation
│       │   └── db.js                      # Mongoose connection
│       ├── middleware/
│       │   ├── auth.js                    # protect + adminOnly JWT guards
│       │   └── validate.js                # express-validator handler
│       ├── services/
│       │   └── mlServiceClient.js         # FastAPI ML HTTP client
│       ├── utils/
│       │   └── email.js                   # Nodemailer + email templates
│       └── modules/
│           ├── auth/
│           ├── loan/
│           ├── admin/
│           ├── analytics/
│           └── notification/
│
├── ml-service/                            # Python FastAPI + Scikit-learn (port 8000)
│   ├── .dockerignore
│   ├── .env.example
│   ├── .gitignore
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── api/
│   │   ├── __init__.py
│   │   └── main.py
│   ├── schemas/
│   │   ├── __init__.py
│   │   └── prediction.py
│   ├── services/
│   │   ├── __init__.py
│   │   └── config.py
│   ├── training/
│   │   ├── __init__.py
│   │   └── train.py
│   ├── preprocessing/
│   │   ├── __init__.py
│   │   └── preprocessing.py
│   ├── prediction/
│   │   ├── __init__.py
│   │   └── predict.py
│   ├── models/
│   ├── dataset/
│   │   └── loan_data.csv
│   └── tests/
│       └── __init__.py
│
└── docs/
    ├── API.md
    ├── ARCHITECTURE.md
    ├── DATABASE_SCHEMA.md
    ├── FOLDER_STRUCTURE.md
    └── PROJECT_WORKFLOW.md
```
