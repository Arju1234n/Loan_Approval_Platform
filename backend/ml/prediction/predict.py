"""
Standalone batch prediction script using the unified Scikit-learn pipeline.

Usage (from ml-service/ directory):
    python prediction/predict.py --input data/batch.csv --output results/predictions.csv
"""

import argparse
import os
import sys
import joblib
import pandas as pd

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from preprocessing.preprocessing import prepare_model_inputs
from services.config import get_ml_config


def load_pipeline():
    cfg = get_ml_config()
    pipeline_path = os.path.join(str(cfg.models_dir), "loan_pipeline.pkl")
    return joblib.load(pipeline_path)


def predict_batch(input_path: str, output_path: str):
    pipeline = load_pipeline()
    raw_df = pd.read_csv(input_path)
    X = prepare_model_inputs(raw_df)

    preds = pipeline.predict(X)
    probs = pipeline.predict_proba(X)[:, 1]

    result_df = raw_df.copy()
    result_df["Predicted_Class"] = preds
    result_df["Approval_Probability"] = probs.round(4)
    result_df["Risk_Recommendation"] = result_df["Predicted_Class"].map({1: "Approved", 0: "Rejected"})

    result_df.to_csv(output_path, index=False)
    print(f"Predictions saved to: {output_path}")
    return result_df


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="CreditWise batch predictor")
    parser.add_argument("--input", required=True, help="Path to input CSV")
    parser.add_argument("--output", required=True, help="Path to output CSV")
    args = parser.parse_args()
    predict_batch(args.input, args.output)
