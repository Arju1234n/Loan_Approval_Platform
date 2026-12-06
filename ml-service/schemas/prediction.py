"""Pydantic request and response schemas for the ML inference API."""

from typing import Dict, List, Literal, Optional, Any
from pydantic import BaseModel, Field


EmploymentStatus = Literal["Salaried", "Self-employed", "Contract", "Unemployed"]
LoanPurpose = Literal["Home", "Car", "Education", "Business", "Personal"]
PropertyArea = Literal["Urban", "Semiurban", "Rural"]
EducationLevel = Literal["Graduate", "Not Graduate"]
EmployerCategory = Literal["Private", "Government", "MNC", "Business", "Unemployed"]
GenderType = Literal["Male", "Female"]
MaritalStatusType = Literal["Married", "Single"]


class LoanPredictionRequest(BaseModel):
    applicant_income: float = Field(..., gt=0, json_schema_extra={"example": 15000})
    coapplicant_income: float = Field(0, ge=0, json_schema_extra={"example": 5000})
    employment_status: EmploymentStatus = Field(..., json_schema_extra={"example": "Salaried"})
    age: int = Field(..., gt=18, lt=100, json_schema_extra={"example": 35})
    dependents: int = Field(0, ge=0, le=15, json_schema_extra={"example": 1})
    credit_score: int = Field(..., ge=300, le=900, json_schema_extra={"example": 720})
    existing_loans: int = Field(0, ge=0, le=50, json_schema_extra={"example": 1})
    dti_ratio: float = Field(..., ge=0.0, le=1.0, json_schema_extra={"example": 0.3})
    savings: float = Field(0, ge=0, json_schema_extra={"example": 15000})
    collateral_value: float = Field(0, ge=0, json_schema_extra={"example": 25000})
    loan_amount: float = Field(..., gt=0, json_schema_extra={"example": 20000})
    loan_term: int = Field(..., ge=1, le=360, json_schema_extra={"example": 48})
    loan_purpose: LoanPurpose = Field(..., json_schema_extra={"example": "Home"})
    property_area: PropertyArea = Field(..., json_schema_extra={"example": "Urban"})
    education_level: EducationLevel = Field(..., json_schema_extra={"example": "Graduate"})
    employer_category: EmployerCategory = Field(..., json_schema_extra={"example": "Private"})
    marital_status: Optional[MaritalStatusType] = Field(None, json_schema_extra={"example": "Married"})
    gender: Optional[GenderType] = Field(None, json_schema_extra={"example": "Male"})


class LoanPredictionResponse(BaseModel):
    prediction: str
    approved: bool
    risk_class: str
    recommendation: str
    decision_support_only: bool
    disclaimer: str
    confidence: float
    approval_probability: float
    calibrated: bool
    confidence_pct: str
    reasons: List[str]
    risk_factors: List[str]
    top_feature_importances: List[Dict[str, Any]]
    model_used: str
    model_version: str
    timestamp: str
