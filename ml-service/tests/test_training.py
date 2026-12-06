import os
import numpy as np
import pandas as pd

from training.train import compute_fairness_audit, run_training_pipeline
from services.model_service import classify_risk, generate_explainability_factors


def test_compute_fairness_audit_calculates_parity_difference():
    sens = pd.DataFrame({
        "Gender": ["Female", "Female", "Male", "Male"],
        "Marital_Status": ["Married", "Single", "Married", "Single"],
    })
    y_true = pd.Series([1, 0, 1, 0])
    y_pred = np.array([1, 0, 1, 1])

    audit = compute_fairness_audit(sens, y_true, y_pred)
    assert audit["Gender"]["groups"]["Female"]["predicted_positive_rate"] == 0.5
    assert audit["Gender"]["groups"]["Male"]["predicted_positive_rate"] == 1.0
    assert audit["Gender"]["demographic_parity_difference"] == 0.5


def test_classify_risk_and_explainability_branches():
    assert classify_risk(0.85)[0] == "Low Risk"
    assert classify_risk(0.55)[0] == "Moderate Risk"
    assert classify_risk(0.20)[0] == "High Risk"

    reasons, risks = generate_explainability_factors({
        "credit_score": 550,
        "dti_ratio": 0.65,
        "savings": 1000,
        "existing_loans": 4,
        "applicant_income": 5000,
        "coapplicant_income": 0,
        "loan_amount": 50000,
        "collateral_value": 0,
        "employment_status": "Unemployed",
    })
    assert len(reasons) == 0
    assert len(risks) >= 4


def test_run_training_pipeline_in_temp_dir(tmp_path, monkeypatch):
    models_out = tmp_path / "models"
    monkeypatch.setenv("MODELS_DIR", str(models_out))
    metadata = run_training_pipeline()
    assert (models_out / "loan_pipeline.pkl").exists()
    assert (models_out / "model_metadata.json").exists()
    assert metadata["dataset_info"]["data_type"] == "synthetic"
    assert metadata["best_model"] in {"Logistic Regression", "KNN", "Naive Bayes", "Random Forest"}
    assert "roc_auc" in metadata["metrics"]
