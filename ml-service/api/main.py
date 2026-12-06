"""
CreditWise FastAPI ML Microservice
Endpoints: GET /, GET /health, GET /model-info, POST /predict
"""

from contextlib import asynccontextmanager
from datetime import datetime, timezone
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from schemas.prediction import LoanPredictionRequest, LoanPredictionResponse
from services.config import get_ml_config
from services.model_service import ModelArtifactError, ModelService


ml_config = get_ml_config()
model_service = ModelService(ml_config.models_dir)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Preload artifacts when present; keep service bootable so /health & /predict return 503 if missing.
    try:
        model_service.load_artifacts()
    except ModelArtifactError:
        pass
    yield


app = FastAPI(
    title="CreditWise ML Engine",
    description="Local Scikit-learn Loan Risk Assessment Microservice (Decision Support Only)",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ml_config.allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "service": "CreditWise ML Engine",
        "version": "2.0.0",
        "status": "running",
        "endpoints": {
            "health": "GET /health",
            "model_info": "GET /model-info",
            "predict": "POST /predict",
        },
    }


@app.get("/health")
def health():
    try:
        metadata = model_service.get_metadata()
    except ModelArtifactError as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Model artifacts unavailable: {exc}",
        ) from exc

    return {
        "status": "healthy",
        "model": metadata.get("best_model"),
        "model_version": metadata.get("model_version"),
        "calibrated": metadata.get("calibrated", False),
        "metrics": metadata.get("metrics"),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.get("/model-info")
def model_info():
    try:
        return model_service.get_metadata()
    except ModelArtifactError as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Model metadata unavailable: {exc}",
        ) from exc


@app.post("/predict", response_model=LoanPredictionResponse)
def predict(req: LoanPredictionRequest):
    try:
        result = model_service.predict(req.model_dump())
        return LoanPredictionResponse(**result)
    except ModelArtifactError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Inference failed: {exc}") from exc


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("api.main:app", host=ml_config.host, port=ml_config.port, reload=True)
