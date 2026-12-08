"""
Modular Python ML inference bridge embedded inside backend/ml/.
Reads newline-delimited JSON commands from stdin and returns JSON results on stdout.
Preserves exact schemas, preprocessing, calibrated Random Forest pipeline, and explainability.
"""

from datetime import datetime, timezone
import json
from pathlib import Path
import sys

ML_ROOT = Path(__file__).resolve().parent
if str(ML_ROOT) not in sys.path:
    sys.path.insert(0, str(ML_ROOT))

from pydantic import ValidationError
from schemas.prediction import LoanPredictionRequest
from services.config import get_ml_config
from services.model_service import ModelArtifactError, ModelService

ml_config = get_ml_config()
model_service = ModelService(ml_config.models_dir)

# Preload artifacts when available; keep bridge ready to return structured error if missing.
try:
    model_service.load_artifacts()
except ModelArtifactError:
    pass


def handle_request(msg: dict) -> dict:
    req_id = msg.get("id")
    action = msg.get("action")
    payload = msg.get("payload") or {}

    try:
        if action == "health":
            metadata = model_service.get_metadata()
            return {
                "id": req_id,
                "ok": True,
                "data": {
                    "status": "healthy",
                    "model": metadata.get("best_model"),
                    "model_version": metadata.get("model_version"),
                    "calibrated": metadata.get("calibrated", False),
                    "metrics": metadata.get("metrics"),
                    "timestamp": datetime.now(timezone.utc).isoformat(),
                },
            }

        if action == "model-info":
            return {"id": req_id, "ok": True, "data": model_service.get_metadata()}

        if action == "predict":
            validated = LoanPredictionRequest(**payload)
            result = model_service.predict(validated.model_dump())
            return {"id": req_id, "ok": True, "data": result}

        return {"id": req_id, "ok": False, "status": 400, "error": f"Unknown ML action: {action}"}

    except ModelArtifactError as exc:
        return {"id": req_id, "ok": False, "status": 503, "error": str(exc)}
    except (ValidationError, ValueError) as exc:
        return {"id": req_id, "ok": False, "status": 422, "error": str(exc)}
    except Exception as exc:
        return {"id": req_id, "ok": False, "status": 500, "error": f"Inference failed: {exc}"}


def main() -> None:
    for raw_line in sys.stdin:
        line = raw_line.strip()
        if not line:
            continue
        try:
            msg = json.loads(line)
        except json.JSONDecodeError as exc:
            sys.stdout.write(json.dumps({"ok": False, "status": 400, "error": str(exc)}) + "\n")
            sys.stdout.flush()
            continue

        response = handle_request(msg)
        sys.stdout.write(json.dumps(response) + "\n")
        sys.stdout.flush()


if __name__ == "__main__":
    main()
