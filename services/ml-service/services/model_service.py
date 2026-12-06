"""Model loading, risk inference, and explainability service."""

from datetime import datetime, timezone
import json
import os
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import joblib
import numpy as np
import pandas as pd

from preprocessing.preprocessing import prepare_model_inputs


DISCLAIMER_TEXT = (
    "ML risk assessment is decision support only and does not guarantee loan approval. "
    "Final lending decisions are made by authorized underwriting administrators."
)


class ModelArtifactError(RuntimeError):
    """Raised when required serialized model or metadata artifacts are missing or invalid."""


def classify_risk(approval_probability: float) -> Tuple[str, str]:
    if approval_probability >= 0.70:
        return "Low Risk", "Recommend Approval Review"
    if approval_probability >= 0.40:
        return "Moderate Risk", "Manual Underwriting Review Recommended"
    return "High Risk", "Recommend Decline Review"


def generate_explainability_factors(data: Dict[str, Any]) -> Tuple[List[str], List[str]]:
    reasons: List[str] = []
    risks: List[str] = []

    cs = data.get("credit_score", 0)
    dti = data.get("dti_ratio", 1.0)
    savings = data.get("savings", 0)
    existing = data.get("existing_loans", 0)
    total_income = data.get("applicant_income", 0) + data.get("coapplicant_income", 0)
    loan_amount = data.get("loan_amount", 0)
    collateral = data.get("collateral_value", 0)
    emp = data.get("employment_status", "")

    if cs >= 750:
        reasons.append("Strong Credit Score (>=750)")
    elif cs >= 700:
        reasons.append("Good Credit Score (700-749)")
    elif cs < 600:
        risks.append("Low Credit Score (<600)")
    else:
        risks.append("Moderate Credit Score (600-699)")

    if dti <= 0.30:
        reasons.append("Healthy Debt-to-Income Ratio (<=30%)")
    elif dti >= 0.50:
        risks.append("Elevated Debt-to-Income Ratio (>=50%)")
    else:
        risks.append("Moderate Debt-to-Income Ratio (31%-49%)")

    if savings >= 15000:
        reasons.append("Solid Savings Buffer")
    elif savings < 5000:
        risks.append("Limited Savings Buffer")

    if collateral >= loan_amount * 0.5 and collateral > 0:
        reasons.append("Meaningful Collateral Coverage")

    if existing == 0:
        reasons.append("No Existing Loan Obligations")
    elif existing >= 3:
        risks.append("Multiple Existing Loan Obligations")

    if total_income >= 20000:
        reasons.append("Strong Combined Monthly Income")
    elif total_income < 8000:
        risks.append("Low Combined Monthly Income")

    if emp == "Salaried":
        reasons.append("Stable Salaried Employment")
    elif emp == "Unemployed":
        risks.append("Unemployed Status")
    elif emp == "Self-employed":
        risks.append("Variable Self-Employed Income")

    return reasons[:5], risks[:5]


def extract_top_feature_importances(pipeline: Any, top_n: int = 5) -> List[Dict[str, Any]]:
    """
    Extract aggregated feature importances from the fitted Random Forest / linear estimator
    inside a Pipeline or CalibratedClassifierCV.
    """
    try:
        sub_pipelines = []
        if hasattr(pipeline, "calibrated_classifiers_"):
            sub_pipelines = [c.estimator for c in pipeline.calibrated_classifiers_]
        else:
            sub_pipelines = [pipeline]

        importances_list = []
        feature_names = None

        for sub in sub_pipelines:
            if not hasattr(sub, "named_steps"):
                continue
            pre = sub.named_steps.get("preprocessor")
            clf = sub.named_steps.get("classifier")
            if pre is not None and feature_names is None and hasattr(pre, "get_feature_names_out"):
                feature_names = pre.get_feature_names_out()
            if hasattr(clf, "feature_importances_"):
                importances_list.append(np.asarray(clf.feature_importances_, dtype=float))
            elif hasattr(clf, "coef_"):
                importances_list.append(np.abs(np.asarray(clf.coef_[0], dtype=float)))

        if not importances_list or feature_names is None:
            return []

        mean_imp = np.mean(importances_list, axis=0)
        total = float(np.sum(mean_imp)) or 1.0

        # Group one-hot encoded categorical sub-features back to their base feature name
        grouped: Dict[str, float] = {}
        for raw_name, weight in zip(feature_names, mean_imp):
            clean = raw_name.split("__", 1)[-1]
            base = clean
            for cat in ("Employment_Status", "Loan_Purpose", "Property_Area", "Education_Level", "Employer_Category"):
                if clean.startswith(f"{cat}_"):
                    base = cat
                    break
            grouped[base] = grouped.get(base, 0.0) + float(weight)

        sorted_items = sorted(grouped.items(), key=lambda x: x[1], reverse=True)[:top_n]
        return [
            {"feature": feat, "importance": round(val / total, 4)}
            for feat, val in sorted_items
        ]
    except Exception:
        return []


class ModelService:
    def __init__(self, models_dir: Path):
        self.models_dir = Path(models_dir)
        self._pipeline: Optional[Any] = None
        self._metadata: Optional[Dict[str, Any]] = None

    def load_artifacts(self, force_reload: bool = False) -> None:
        if not force_reload and self._pipeline is not None and self._metadata is not None:
            return

        pipeline_path = self.models_dir / "loan_pipeline.pkl"
        metadata_path = self.models_dir / "model_metadata.json"

        if not pipeline_path.exists():
            raise ModelArtifactError(f"Missing model pipeline artifact at '{pipeline_path}'.")
        if not metadata_path.exists():
            raise ModelArtifactError(f"Missing model metadata artifact at '{metadata_path}'.")

        try:
            self._pipeline = joblib.load(pipeline_path)
            with open(metadata_path, "r", encoding="utf-8") as f:
                self._metadata = json.load(f)
        except Exception as exc:
            self._pipeline = None
            self._metadata = None
            raise ModelArtifactError(f"Failed to load ML artifacts: {exc}") from exc

    def ensure_loaded(self) -> Tuple[Any, Dict[str, Any]]:
        self.load_artifacts(force_reload=False)
        assert self._pipeline is not None and self._metadata is not None
        return self._pipeline, self._metadata

    def get_metadata(self) -> Dict[str, Any]:
        _, metadata = self.ensure_loaded()
        return metadata

    def predict(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        pipeline, metadata = self.ensure_loaded()

        # Sensitive attributes (gender, marital_status) are intentionally excluded by prepare_model_inputs.
        raw_frame = pd.DataFrame([{
            "Applicant_Income": payload["applicant_income"],
            "Coapplicant_Income": payload.get("coapplicant_income", 0),
            "Employment_Status": payload["employment_status"],
            "Age": payload["age"],
            "Dependents": payload.get("dependents", 0),
            "Credit_Score": payload["credit_score"],
            "Existing_Loans": payload.get("existing_loans", 0),
            "DTI_Ratio": payload["dti_ratio"],
            "Savings": payload.get("savings", 0),
            "Collateral_Value": payload.get("collateral_value", 0),
            "Loan_Amount": payload["loan_amount"],
            "Loan_Term": payload["loan_term"],
            "Loan_Purpose": payload["loan_purpose"],
            "Property_Area": payload["property_area"],
            "Education_Level": payload["education_level"],
            "Employer_Category": payload["employer_category"],
        }])

        X = prepare_model_inputs(raw_frame)
        pred_class = int(pipeline.predict(X)[0])
        proba = pipeline.predict_proba(X)[0]
        approval_prob = float(proba[1])
        confidence = float(max(proba))
        approved = pred_class == 1

        risk_class, recommendation = classify_risk(approval_prob)
        reasons, risks = generate_explainability_factors(payload)
        top_importances = extract_top_feature_importances(pipeline)

        return {
            "prediction": "Approved" if approved else "Rejected",
            "approved": approved,
            "risk_class": risk_class,
            "recommendation": recommendation,
            "decision_support_only": True,
            "disclaimer": DISCLAIMER_TEXT,
            "confidence": round(confidence, 4),
            "approval_probability": round(approval_prob, 4),
            "calibrated": bool(metadata.get("calibrated", False)),
            "confidence_pct": f"{confidence * 100:.1f}%",
            "reasons": reasons,
            "risk_factors": risks,
            "top_feature_importances": top_importances,
            "model_used": metadata.get("best_model", "Unknown"),
            "model_version": metadata.get("model_version", "unknown"),
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
