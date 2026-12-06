# CreditWise Dataset Documentation

## Provenance & Scope
- **File:** `loan_data.csv`
- **Nature:** **Synthetic / benchmark dataset** (1,000 rows × 20 columns). It does **not** represent real-world bank customer records or production credit bureau data.
- **Label Completeness:** 950 rows have non-null `Loan_Approved` labels (`652` `No`, `298` `Yes`; ~31.4% positive class) and 50 rows are missing labels (dropped during cleaning). Each feature column contains 50 missing values (~5%), handled via in-pipeline imputation.

## Feature Schema
- **Identifier (dropped):** `Applicant_ID`
- **Target:** `Loan_Approved` (`Yes` → `1`, `No` → `0`)
- **Model Features (16 non-sensitive attributes):**
  - Numeric (11): `Applicant_Income`, `Coapplicant_Income`, `Age`, `Dependents`, `Credit_Score`, `Existing_Loans`, `DTI_Ratio`, `Savings`, `Collateral_Value`, `Loan_Amount`, `Loan_Term`
  - Categorical (5): `Employment_Status`, `Loan_Purpose`, `Property_Area`, `Education_Level`, `Employer_Category`
- **Excluded Sensitive Attributes (2 — Fairness Auditing Only):**
  - `Gender`, `Marital_Status`
  - These attributes are **never** passed into training or inference features for lending recommendations. They are retained solely for post-hoc fairness auditing on held-out test predictions.
