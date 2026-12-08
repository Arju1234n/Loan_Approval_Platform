import pandas as pd
import numpy as np

from preprocessing.preprocessing import (
    MODEL_FEATURES,
    SENSITIVE_ATTRIBUTES,
    build_preprocessor,
    clean_raw_dataset,
    prepare_model_inputs,
)


def test_clean_raw_dataset_removes_duplicates_and_missing_targets():
    df = pd.DataFrame([
        {"Applicant_ID": 1, "Applicant_Income": 50000, "Loan_Approved": "Yes"},
        {"Applicant_ID": 1, "Applicant_Income": 50000, "Loan_Approved": "Yes"},
        {"Applicant_ID": 2, "Applicant_Income": 20000, "Loan_Approved": None},
        {"Applicant_ID": 3, "Applicant_Income": 15000, "Loan_Approved": "No"},
    ])
    cleaned, y = clean_raw_dataset(df)
    assert "Applicant_ID" not in cleaned.columns
    assert len(cleaned) == 2
    assert list(y) == [1, 0]


def test_prepare_model_inputs_excludes_sensitive_attributes():
    df = pd.DataFrame([{
        "Applicant_Income": 40000,
        "Coapplicant_Income": 5000,
        "Age": 30,
        "Dependents": 1,
        "Credit_Score": 740,
        "Existing_Loans": 0,
        "DTI_Ratio": 0.25,
        "Savings": 50000,
        "Collateral_Value": 0,
        "Loan_Amount": 100000,
        "Loan_Term": 36,
        "Employment_Status": "Salaried",
        "Loan_Purpose": "Personal",
        "Property_Area": "Urban",
        "Education_Level": "Graduate",
        "Employer_Category": "Private",
        "Gender": "Female",
        "Marital_Status": "Single",
    }])
    X = prepare_model_inputs(df)
    assert list(X.columns) == MODEL_FEATURES
    for sensitive in SENSITIVE_ATTRIBUTES:
        assert sensitive not in X.columns


def test_preprocessor_handles_missing_and_unseen_categories_without_leakage():
    train_df = prepare_model_inputs(pd.DataFrame([
        {
            "Applicant_Income": 50000, "Coapplicant_Income": 0, "Age": 32, "Dependents": 0,
            "Credit_Score": 750, "Existing_Loans": 0, "DTI_Ratio": 0.2, "Savings": 25000,
            "Collateral_Value": 0, "Loan_Amount": 100000, "Loan_Term": 24,
            "Employment_Status": "Salaried", "Loan_Purpose": "Home", "Property_Area": "Urban",
            "Education_Level": "Graduate", "Employer_Category": "MNC",
        },
        {
            "Applicant_Income": 30000, "Coapplicant_Income": 5000, "Age": 40, "Dependents": 2,
            "Credit_Score": 620, "Existing_Loans": 2, "DTI_Ratio": 0.45, "Savings": 5000,
            "Collateral_Value": 10000, "Loan_Amount": 200000, "Loan_Term": 48,
            "Employment_Status": "Contract", "Loan_Purpose": "Car", "Property_Area": "Rural",
            "Education_Level": "Not Graduate", "Employer_Category": "Private",
        },
    ]))

    test_df = prepare_model_inputs(pd.DataFrame([{
        "Applicant_Income": np.nan, "Coapplicant_Income": 0, "Age": 29, "Dependents": 1,
        "Credit_Score": 700, "Existing_Loans": 1, "DTI_Ratio": 0.3, "Savings": 10000,
        "Collateral_Value": 0, "Loan_Amount": 50000, "Loan_Term": 12,
        "Employment_Status": "UnseenCategory", "Loan_Purpose": None, "Property_Area": "Semiurban",
        "Education_Level": "Graduate", "Employer_Category": "Government",
    }]))

    pre = build_preprocessor(scale_numeric=True)
    X_train_t = pre.fit_transform(train_df)
    X_test_t = pre.transform(test_df)

    assert not np.isnan(X_train_t).any()
    assert not np.isnan(X_test_t).any()
    assert X_train_t.shape[1] == X_test_t.shape[1]
