"""
Preprocessing utilities and reproducible Scikit-learn ColumnTransformer builder
for the CreditWise ML pipeline.

Ensures zero data leakage by encapsulating imputation, scaling, and categorical
encoding inside Scikit-learn Pipeline/ColumnTransformer objects fitted strictly
on training data. Excludes sensitive attributes from lending decisions.
"""

from typing import Tuple
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler


SENSITIVE_ATTRIBUTES = [
    "Gender",
    "Marital_Status",
]

NUMERIC_FEATURES = [
    "Applicant_Income",
    "Coapplicant_Income",
    "Age",
    "Dependents",
    "Credit_Score",
    "Existing_Loans",
    "DTI_Ratio",
    "Savings",
    "Collateral_Value",
    "Loan_Amount",
    "Loan_Term",
]

CATEGORICAL_FEATURES = [
    "Employment_Status",
    "Loan_Purpose",
    "Property_Area",
    "Education_Level",
    "Employer_Category",
]

MODEL_FEATURES = NUMERIC_FEATURES + CATEGORICAL_FEATURES

# Legacy alias kept for compatibility with existing scripts
NUMERIC_COLUMNS = NUMERIC_FEATURES
CATEGORICAL_COLUMNS = CATEGORICAL_FEATURES


def clean_raw_dataset(df: pd.DataFrame) -> Tuple[pd.DataFrame, pd.Series]:
    """
    Drop identifier column, deduplicate rows, remove unlabeled targets,
    and map Loan_Approved ('Yes'/'No') to binary (1/0).
    """
    cleaned = df.drop(columns=["Applicant_ID"], errors="ignore").drop_duplicates().copy()
    cleaned = cleaned.dropna(subset=["Loan_Approved"])
    y = cleaned["Loan_Approved"].map({"Yes": 1, "No": 0})
    valid_mask = y.notna()
    cleaned = cleaned.loc[valid_mask].copy()
    y = y.loc[valid_mask].astype(int)
    return cleaned, y


def prepare_model_inputs(df: pd.DataFrame) -> pd.DataFrame:
    """
    Select only non-sensitive MODEL_FEATURES in canonical order and coerce dtypes
    while preserving NaNs so imputation occurs strictly inside the fitted pipeline.
    """
    frame = df.copy()
    for col in NUMERIC_FEATURES:
        if col not in frame.columns:
            frame[col] = float("nan")
        frame[col] = pd.to_numeric(frame[col], errors="coerce")

    for col in CATEGORICAL_FEATURES:
        if col not in frame.columns:
            frame[col] = None
        frame[col] = frame[col].where(frame[col].notna(), None)

    return frame[MODEL_FEATURES]


def build_preprocessor(scale_numeric: bool = True) -> ColumnTransformer:
    """
    Build an unfitted ColumnTransformer for numeric imputation (+ optional scaling)
    and categorical mode imputation + OneHotEncoder.
    """
    num_steps = [("imputer", SimpleImputer(strategy="median"))]
    if scale_numeric:
        num_steps.append(("scaler", StandardScaler()))

    numeric_transformer = Pipeline(steps=num_steps)

    categorical_transformer = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("encoder", OneHotEncoder(handle_unknown="ignore", sparse_output=False)),
        ]
    )

    return ColumnTransformer(
        transformers=[
            ("num", numeric_transformer, NUMERIC_FEATURES),
            ("cat", categorical_transformer, CATEGORICAL_FEATURES),
        ],
        remainder="drop",
    )
