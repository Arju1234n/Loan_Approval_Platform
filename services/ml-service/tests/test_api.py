from pathlib import Path
from fastapi.testclient import TestClient

import api.main as main_mod
from services.model_service import ModelService


client = TestClient(main_mod.app)

VALID_PAYLOAD = {
    "applicant_income": 75000,
    "coapplicant_income": 15000,
    "employment_status": "Salaried",
    "age": 34,
    "dependents": 1,
    "credit_score": 765,
    "existing_loans": 1,
    "dti_ratio": 0.24,
    "savings": 120000,
    "collateral_value": 250000,
    "loan_amount": 300000,
    "loan_term": 36,
    "loan_purpose": "Home",
    "property_area": "Urban",
    "education_level": "Graduate",
    "employer_category": "MNC",
    "gender": "Female",
    "marital_status": "Married",
}


def test_root_and_health_and_model_info():
    assert client.get("/").status_code == 200

    health_res = client.get("/health")
    assert health_res.status_code == 200
    health_data = health_res.json()
    assert health_data["status"] == "healthy"
    assert health_data["model_version"] == "2.0.0"

    info_res = client.get("/model-info")
    assert info_res.status_code == 200
    info_data = info_res.json()
    assert info_data["dataset_info"]["data_type"] == "synthetic"
    assert info_data["excluded_sensitive_attributes"] == ["Gender", "Marital_Status"]
    assert set(info_data["validation_results"].keys()) == {
        "Logistic Regression",
        "KNN",
        "Naive Bayes",
        "Random Forest",
    }


def test_predict_returns_calibrated_decision_support_and_ignores_sensitive_fields():
    res_a = client.post("/predict", json=VALID_PAYLOAD)
    assert res_a.status_code == 200
    data_a = res_a.json()
    assert data_a["decision_support_only"] is True
    assert data_a["model_version"] == "2.0.0"
    assert data_a["risk_class"] in {"Low Risk", "Moderate Risk", "High Risk"}
    assert 0.0 <= data_a["approval_probability"] <= 1.0
    assert len(data_a["top_feature_importances"]) > 0

    res_b = client.post("/predict", json={**VALID_PAYLOAD, "gender": "Male", "marital_status": "Single"})
    assert res_b.status_code == 200
    data_b = res_b.json()
    assert data_a["approval_probability"] == data_b["approval_probability"]
    assert data_a["prediction"] == data_b["prediction"]


def test_predict_rejects_invalid_inputs_with_422():
    assert client.post("/predict", json={**VALID_PAYLOAD, "credit_score": 250}).status_code == 422
    assert client.post("/predict", json={**VALID_PAYLOAD, "age": 16}).status_code == 422
    assert client.post("/predict", json={**VALID_PAYLOAD, "employment_status": "Unknown"}).status_code == 422
    assert client.post("/predict", json={**VALID_PAYLOAD, "dti_ratio": 1.5}).status_code == 422


def test_missing_model_artifacts_return_503():
    original_service = main_mod.model_service
    try:
        main_mod.model_service = ModelService(Path("/tmp/nonexistent-creditwise-models"))
        assert client.get("/health").status_code == 503
        assert client.get("/model-info").status_code == 503
        assert client.post("/predict", json=VALID_PAYLOAD).status_code == 503
    finally:
        main_mod.model_service = original_service
