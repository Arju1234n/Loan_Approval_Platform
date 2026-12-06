# API Documentation

Base URL: `http://localhost:5000/api`

## Auth

`POST /auth/register`

Public registration always assigns `role: "user"`.

```json
{ "name": "Aarav", "email": "aarav@example.com", "password": "secret123" }
```

`POST /auth/login`

```json
{ "email": "aarav@example.com", "password": "secret123" }
```

`POST /auth/admin/login`

Admin-only authentication endpoint (returns `403` for non-admin accounts).

`GET /auth/me`

Requires `Authorization: Bearer <token>`.

`POST /auth/logout`

Client-side token removal plus confirmation response.

## Loans

`POST /loans/apply`

```json
{
  "income": 15000,
  "coApplicantIncome": 5000,
  "employmentStatus": "Salaried",
  "age": 34,
  "maritalStatus": "Married",
  "dependents": 1,
  "creditScore": 735,
  "existingLoans": 1,
  "monthlyDebtObligations": 4000,
  "savings": 18000,
  "collateralValue": 40000,
  "loanAmount": 22000,
  "loanTerm": 48,
  "loanPurpose": "Home",
  "propertyArea": "Urban",
  "educationLevel": "Graduate",
  "gender": "Male",
  "employerCategory": "Private"
}
```

Response includes saved application (`status: "pending_review"`), server-computed `dtiRatio`, ML risk recommendation, confidence, and explainability factors.

`GET /loans/my-applications`

Returns authenticated user's history.

`GET /loans/:id`

Returns one application if owned by the user (`403` on non-owner IDOR access) or requested by an admin.

`POST /loans/:id/respond`

```json
{ "applicantResponse": "Uploaded updated bank statement and salary slip details." }
```

Allows the application owner to respond when status is `info_requested` or `under_review`, returning status to `pending_review`.

## Admin

All admin routes require an admin JWT.

`GET /admin/dashboard`

Returns summary cards, recent applications, users, and decision logs.

`GET /admin/applications?status=approved&prediction=Approved&search=home`

Returns filtered applications.

`GET /admin/users?search=aarav`

Returns filtered users.

`PATCH /admin/applications/:id/override`

```json
{ "status": "approved", "adminNote": "Manual underwriting verification completed." }
```

`adminNote` is mandatory (minimum 5 characters). Allowed statuses: `approved`, `rejected`, `under_review`, `info_requested`.

`GET /admin/audit-logs?targetId=<applicationId>&limit=50`

Returns immutable admin decision audit logs.

## Analytics

`GET /analytics`

Returns total applications, approved/rejected counts, approval rate, average loan amount, average credit score, monthly trends, approval trends, loan amount distribution, and credit score distribution.

`GET /analytics/model-info`

Authenticated endpoint returning live ML model version, evaluation metrics, calibration details, and excluded sensitive attribute audit metadata from the ML service.

## Notifications

`GET /notifications/my`

Authenticated user's in-app notifications.

`PATCH /notifications/:id/read` / `PATCH /notifications/read-all`

Marks user notification(s) as read.

`GET /notifications/email-logs`

Admin-only list of notification attempts.

## ML Engine

Base URL: `http://localhost:8000`

- `GET /`
- `GET /health` (returns `503` if model artifacts are missing)
- `GET /model-info` (returns versioned model evaluation, calibration, and fairness audit metadata)
- `POST /predict` (validates inputs strictly, excludes sensitive attributes, returns risk class, calibrated probability, model version, and explainability)
