# Architecture

```mermaid
flowchart LR
  User["React User (:5173)"] --> Web["Vite / Nginx Web App"]
  Admin["React Admin (:5173)"] --> Web
  Web -->|"Proxy /api -> :5000"| API["Express API (:5000)"]
  API --> Auth["Auth Module"]
  API --> Loan["Loan Module"]
  API --> AdminModule["Admin Module"]
  API --> Analytics["Analytics Module"]
  API --> Notification["Notification Module"]
  Loan --> MLClient["ML Service Client"]
  MLClient -->|"HTTP :8000"| ML["FastAPI ML Engine (:8000)"]
  ML --> Model["Scikit-learn Artifacts"]
  API --> Mongo["MongoDB (:27017 / Atlas)"]
  API --> Mail["Nodemailer SMTP"]
```

## Service Boundaries

1. **Frontend (`frontend/`, port `5173`)**: React 19 + Vite SPA organized by domain `features/` (`auth`, `dashboard`, `loan`, `admin`, `analytics`, `profile`), shared `components/`, `layouts/`, `routes/`, `hooks/`, `services/`, and `utils/`. In local development, Vite proxies `/api/*` to `http://localhost:5000` (or `http://backend:5000` inside Docker Compose).
2. **Backend (`backend/`, port `5000`)**: Node.js + Express REST API organized into `config/` (`env.js`, `db.js`), `middleware/`, `services/` (`mlServiceClient.js`), `utils/`, and domain `modules/`. Startup validates environment configuration via `validateEnv()` before connecting to MongoDB.
3. **ML Service (`ml-service/`, port `8000`)**: Local Python FastAPI + Scikit-learn inference and training microservice organized into `api/`, `schemas/`, `services/` (`config.py`), `training/`, `preprocessing/`, `prediction/`, `models/`, `dataset/`, and `tests/`. No external AI/LLM APIs are used.

## Backend Flow

Routes call validation middleware, controllers, services, repositories, and then MongoDB. External service calls (such as FastAPI inference) are isolated under `src/services/`.

## ML Flow

The FastAPI service resolves runtime paths via `services/config.py`, validates payloads via `schemas/prediction.py`, loads serialized Scikit-learn artifacts, scales features, runs prediction, and returns risk/explainability metadata.

## Local Development & Containerization

- **Local bare-metal**: Run ML Engine (`:8000`), Express API (`:5000`), and Vite (`:5173`).
- **Docker Compose**: `docker-compose.yml` orchestrates `mongodb`, `ml-service`, `backend`, and `frontend` with service healthchecks and a shared bridge network.
- **Preserved PaaS configs**: Existing `render.yaml` and `frontend/vercel.json` remain intact alongside Docker setup.
