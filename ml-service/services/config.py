"""Environment configuration and validation for the CreditWise ML Service."""

from dataclasses import dataclass
from pathlib import Path
import os
from typing import List


BASE_DIR = Path(__file__).resolve().parent.parent


@dataclass(frozen=True)
class MLConfig:
    host: str
    port: int
    models_dir: Path
    dataset_path: Path
    allowed_origins: List[str]


def _resolve_path(raw: str) -> Path:
    path = Path(raw)
    return path if path.is_absolute() else (BASE_DIR / path).resolve()


def get_ml_config() -> MLConfig:
    host = os.getenv("ML_HOST", "0.0.0.0")
    raw_port = os.getenv("PORT") or os.getenv("ML_PORT") or "8000"
    try:
        port = int(raw_port)
    except ValueError as exc:
        raise ValueError(f"Invalid ML_PORT/PORT value: '{raw_port}'. Must be an integer.") from exc

    if port < 1 or port > 65535:
        raise ValueError(f"Invalid ML_PORT/PORT value: {port}. Must be between 1 and 65535.")

    models_dir = _resolve_path(os.getenv("MODELS_DIR", "models"))
    dataset_path = _resolve_path(os.getenv("DATASET_PATH", "dataset/loan_data.csv"))

    raw_origins = os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:5000,http://localhost:5173",
    )
    allowed_origins = [o.strip() for o in raw_origins.split(",") if o.strip()]

    return MLConfig(
        host=host,
        port=port,
        models_dir=models_dir,
        dataset_path=dataset_path,
        allowed_origins=allowed_origins,
    )
