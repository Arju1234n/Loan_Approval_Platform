"""
CreditWise ML Training & Evaluation Pipeline (Phase 4)

Implements a leak-free Scikit-learn Pipeline comparing 4 classifiers:
  1. Logistic Regression
  2. K-Nearest Neighbors (KNN)
  3. Gaussian Naive Bayes
  4. Random Forest

Key Guarantees:
  - Train / Validation / Test split (60% / 20% / 20%, stratified).
  - Imputation, encoding, scaling, and calibration fitted strictly on training data.
  - Sensitive attributes (Gender, Marital_Status) excluded from model features
    and retained solely for post-hoc fairness auditing on the held-out test set.
  - Reproducible unified artifact saved to models/loan_pipeline.pkl with
    versioned metadata in models/model_metadata.json.
"""

from datetime import datetime, timezone
import json
import os
import sys
from typing import Any, Dict

import joblib
import numpy as np
import pandas as pd
from sklearn.base import clone
from sklearn.calibration import CalibratedClassifierCV
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    brier_score_loss,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import GaussianNB
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import Pipeline

# Allow running directly as `python training/train.py` from ml-service/
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from preprocessing.preprocessing import (
    CATEGORICAL_FEATURES,
    MODEL_FEATURES,
    NUMERIC_FEATURES,
    SENSITIVE_ATTRIBUTES,
    build_preprocessor,
    clean_raw_dataset,
    prepare_model_inputs,
)
from services.config import get_ml_config


RANDOM_STATE = 42
MODEL_VERSION = "2.0.0"


def evaluate_classifier(estimator, X_eval: pd.DataFrame, y_eval: pd.Series) -> Dict[str, Any]:
    """Compute classification, ROC-AUC, Brier score, and confusion matrix metrics."""
    y_pred = estimator.predict(X_eval)
    y_proba = estimator.predict_proba(X_eval)[:, 1]

    return {
        "accuracy": round(float(accuracy_score(y_eval, y_pred)), 4),
        "precision": round(float(precision_score(y_eval, y_pred, zero_division=0)), 4),
        "recall": round(float(recall_score(y_eval, y_pred, zero_division=0)), 4),
        "f1_score": round(float(f1_score(y_eval, y_pred, zero_division=0)), 4),
        "roc_auc": round(float(roc_auc_score(y_eval, y_proba)), 4),
        "brier_score": round(float(brier_score_loss(y_eval, y_proba)), 4),
        "confusion_matrix": confusion_matrix(y_eval, y_pred).tolist(),
    }


def compute_fairness_audit(
    sensitive_test: pd.DataFrame,
    y_true: pd.Series,
    y_pred: np.ndarray,
) -> Dict[str, Any]:
    """
    Audit positive prediction rates and approval parity gaps across excluded
    sensitive attributes on the held-out test set.
    """
    audit: Dict[str, Any] = {}
    eval_df = sensitive_test.copy()
    eval_df["y_true"] = y_true.values
    eval_df["y_pred"] = y_pred

    for attr in SENSITIVE_ATTRIBUTES:
        if attr not in eval_df.columns:
            continue
        group_stats = {}
        rates = []
        sub = eval_df.dropna(subset=[attr])
        for group_val, grp in sub.groupby(attr):
            pos_rate = float(grp["y_pred"].mean()) if len(grp) else 0.0
            actual_rate = float(grp["y_true"].mean()) if len(grp) else 0.0
            rates.append(pos_rate)
            group_stats[str(group_val)] = {
                "count": int(len(grp)),
                "predicted_positive_rate": round(pos_rate, 4),
                "actual_positive_rate": round(actual_rate, 4),
            }

        parity_gap = round(max(rates) - min(rates), 4) if len(rates) >= 2 else 0.0
        audit[attr] = {
            "groups": group_stats,
            "demographic_parity_difference": parity_gap,
        }

    return audit


def run_training_pipeline() -> Dict[str, Any]:
    cfg = get_ml_config()
    data_path = str(cfg.dataset_path)
    models_dir = str(cfg.models_dir)
    os.makedirs(models_dir, exist_ok=True)

    print("=" * 68)
    print(f"CreditWise ML Training Pipeline v{MODEL_VERSION}")
    print("=" * 68)

    # 1. Load dataset
    raw_df = pd.read_csv(data_path)
    print(f"[1/7] Loaded raw dataset: {raw_df.shape[0]} rows x {raw_df.shape[1]} columns")
    print(f"      Duplicate rows: {int(raw_df.duplicated().sum())}")
    print(f"      Missing target rows: {int(raw_df['Loan_Approved'].isna().sum())}")

    # 2. Clean rows & separate sensitive attributes
    cleaned_df, y = clean_raw_dataset(raw_df)
    X = prepare_model_inputs(cleaned_df)
    sensitive_df = cleaned_df[SENSITIVE_ATTRIBUTES].copy()

    class_counts = y.value_counts().to_dict()
    pos_ratio = float(y.mean())
    print(f"[2/7] Cleaned labeled samples: {len(X)} | Class distribution: {class_counts} (positive={pos_ratio:.2%})")

    # 3. Stratified Train / Validation / Test split (60 / 20 / 20)
    X_train_val, X_test, y_train_val, y_test, _, sens_test = train_test_split(
        X, y, sensitive_df, test_size=0.20, random_state=RANDOM_STATE, stratify=y
    )
    X_train, X_val, y_train, y_val = train_test_split(
        X_train_val, y_train_val, test_size=0.25, random_state=RANDOM_STATE, stratify=y_train_val
    )
    print(f"[3/7] Splits -> Train: {len(X_train)} | Validation: {len(X_val)} | Test: {len(X_test)}")

    # 4. Candidate pipelines (fit strictly on X_train)
    candidates = {
        "Logistic Regression": Pipeline(
            steps=[
                ("preprocessor", build_preprocessor(scale_numeric=True)),
                ("classifier", LogisticRegression(max_iter=1000, class_weight="balanced", random_state=RANDOM_STATE)),
            ]
        ),
        "KNN": Pipeline(
            steps=[
                ("preprocessor", build_preprocessor(scale_numeric=True)),
                ("classifier", KNeighborsClassifier(n_neighbors=7)),
            ]
        ),
        "Naive Bayes": Pipeline(
            steps=[
                ("preprocessor", build_preprocessor(scale_numeric=True)),
                ("classifier", GaussianNB()),
            ]
        ),
        "Random Forest": Pipeline(
            steps=[
                ("preprocessor", build_preprocessor(scale_numeric=False)),
                ("classifier", RandomForestClassifier(
                    n_estimators=200,
                    max_depth=8,
                    min_samples_leaf=5,
                    class_weight="balanced",
                    random_state=RANDOM_STATE,
                )),
            ]
        ),
    }

    print("[4/7] Training and evaluating 4 models on validation set...")
    validation_results: Dict[str, Dict[str, Any]] = {}
    fitted_pipelines: Dict[str, Pipeline] = {}

    for name, pipe in candidates.items():
        pipe.fit(X_train, y_train)
        fitted_pipelines[name] = pipe
        metrics = evaluate_classifier(pipe, X_val, y_val)
        validation_results[name] = metrics
        print(
            f"      - {name:<20} | Acc: {metrics['accuracy']:.4f} | "
            f"Prec: {metrics['precision']:.4f} | Rec: {metrics['recall']:.4f} | "
            f"F1: {metrics['f1_score']:.4f} | AUC: {metrics['roc_auc']:.4f} | Brier: {metrics['brier_score']:.4f}"
        )

    # 5. Select best model by validation F1 (tie-break by ROC-AUC)
    best_model_name = max(
        validation_results,
        key=lambda k: (validation_results[k]["f1_score"], validation_results[k]["roc_auc"]),
    )
    best_uncalibrated = fitted_pipelines[best_model_name]
    uncal_val_metrics = validation_results[best_model_name]
    print(f"[5/7] Selected best validation model: {best_model_name} (Val F1={uncal_val_metrics['f1_score']:.4f})")

    # 6. Calibrate probabilities using 5-fold CV strictly on training data
    calibrated_estimator = CalibratedClassifierCV(
        estimator=clone(candidates[best_model_name]),
        method="sigmoid",
        cv=5,
    )
    calibrated_estimator.fit(X_train, y_train)
    cal_val_metrics = evaluate_classifier(calibrated_estimator, X_val, y_val)

    use_calibrated = (
        cal_val_metrics["brier_score"] <= uncal_val_metrics["brier_score"]
        and cal_val_metrics["roc_auc"] >= uncal_val_metrics["roc_auc"] - 0.01
    )
    final_pipeline = calibrated_estimator if use_calibrated else best_uncalibrated
    calibration_info = {
        "method": "sigmoid",
        "applied": bool(use_calibrated),
        "uncalibrated_val_brier": uncal_val_metrics["brier_score"],
        "calibrated_val_brier": cal_val_metrics["brier_score"],
        "uncalibrated_val_f1": uncal_val_metrics["f1_score"],
        "calibrated_val_f1": cal_val_metrics["f1_score"],
    }
    print(
        f"[6/7] Calibration check -> applied={use_calibrated} | "
        f"Brier uncal={uncal_val_metrics['brier_score']:.4f} vs cal={cal_val_metrics['brier_score']:.4f}"
    )

    # 7. Final held-out test evaluation & fairness audit
    test_metrics = evaluate_classifier(final_pipeline, X_test, y_test)
    test_preds = final_pipeline.predict(X_test)
    fairness_audit = compute_fairness_audit(sens_test, y_test, test_preds)

    print(
        f"[7/7] Held-out Test Metrics ({best_model_name}): "
        f"Acc={test_metrics['accuracy']:.4f}, Prec={test_metrics['precision']:.4f}, "
        f"Rec={test_metrics['recall']:.4f}, F1={test_metrics['f1_score']:.4f}, "
        f"ROC-AUC={test_metrics['roc_auc']:.4f}"
    )

    pipeline_path = os.path.join(models_dir, "loan_pipeline.pkl")
    features_path = os.path.join(models_dir, "feature_columns.pkl")
    metadata_path = os.path.join(models_dir, "model_metadata.json")

    joblib.dump(final_pipeline, pipeline_path)
    joblib.dump(MODEL_FEATURES, features_path)

    metadata = {
        "model_version": MODEL_VERSION,
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "best_model": best_model_name,
        "calibrated": bool(use_calibrated),
        "dataset_info": {
            "source": "dataset/loan_data.csv",
            "data_type": "synthetic",
            "raw_rows": int(len(raw_df)),
            "clean_labeled_rows": int(len(cleaned_df)),
            "class_distribution": {str(k): int(v) for k, v in class_counts.items()},
            "positive_class_ratio": round(pos_ratio, 4),
            "splits": {
                "train": int(len(X_train)),
                "validation": int(len(X_val)),
                "test": int(len(X_test)),
            },
        },
        "metrics": test_metrics,
        "test_metrics": test_metrics,
        "validation_results": validation_results,
        "all_results": validation_results,
        "calibration": calibration_info,
        "feature_columns": MODEL_FEATURES,
        "numeric_features": NUMERIC_FEATURES,
        "categorical_features": CATEGORICAL_FEATURES,
        "excluded_sensitive_attributes": SENSITIVE_ATTRIBUTES,
        "fairness_audit": fairness_audit,
    }

    with open(metadata_path, "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)

    print(f"Saved pipeline artifact -> {pipeline_path}")
    print(f"Saved metadata artifact -> {metadata_path}")
    return metadata


if __name__ == "__main__":
    run_training_pipeline()
