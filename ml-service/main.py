"""
PhishGuard - Python FastAPI Machine Learning Prediction Service
Exposes /predict, /health, and /model/metrics endpoints for real-time inference.
"""

import os
import sys
import json
from contextlib import asynccontextmanager
from typing import Dict, Any, List
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl
import joblib

# Add src to path
sys.path.append(os.path.join(os.path.dirname(__file__), 'src'))
from feature_extractor import extract_features_dict, extract_features_vector, FEATURE_NAMES
from explainer import generate_explanations, generate_recommendations

MODEL_PATH = os.path.join(os.path.dirname(__file__), 'models', 'best_model.joblib')
METRICS_PATH = os.path.join(os.path.dirname(__file__), 'models', 'model_metrics.json')

# Global model state
state = {
    'model': None,
    'metrics': None,
    'ready': False
}

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load model on startup
    if os.path.exists(MODEL_PATH):
        try:
            state['model'] = joblib.load(MODEL_PATH)
            print(f"[FastAPI Lifespan] Loaded trained ML model from {MODEL_PATH}")
            state['ready'] = True
        except Exception as e:
            print(f"[FastAPI Lifespan Error] Could not load model: {e}")
    else:
        print(f"[FastAPI Lifespan Notice] Model file not found at {MODEL_PATH}. Training pipeline pending.")

    if os.path.exists(METRICS_PATH):
        try:
            with open(METRICS_PATH, 'r') as f:
                state['metrics'] = json.load(f)
        except Exception as e:
            print(f"[FastAPI Lifespan Error] Could not load metrics: {e}")

    yield

app = FastAPI(
    title="PhishGuard ML Prediction Engine",
    description="Cybersecurity URL Feature Extraction & Threat Classification Service",
    version="1.0.0",
    lifespan=lifespan
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class URLRequest(BaseModel):
    url: str

class ExplanationItem(BaseModel):
    feature: str
    impact: str
    value: Any

class PredictionResponse(BaseModel):
    url: str
    domain: str
    prediction: str
    confidence: float
    risk_level: str
    features: Dict[str, Any]
    explanations: List[Dict[str, Any]]
    recommendations: List[str]
    model_name: str
    model_version: str

@app.get("/health")
def health():
    return {
        "status": "ONLINE",
        "service": "PhishGuard ML Engine",
        "model_loaded": state['ready'],
        "model_architecture": state['metrics']['model_name'] if state['metrics'] else "None"
    }

@app.get("/model/metrics")
def get_metrics():
    if state['metrics']:
        return state['metrics']
    return {
        "message": "Model metrics not yet generated. Please execute train.py."
    }

@app.post("/predict", response_model=PredictionResponse)
def predict(request: URLRequest):
    url = request.url.strip()
    if not url:
        raise HTTPException(status_code=400, detail="Target URL is required.")

    # 1. Deterministic URL Feature Extraction
    features_dict = extract_features_dict(url)
    features_vector = np.array([[features_dict[name] for name in FEATURE_NAMES]], dtype=float)

    # 2. Model Inference
    model = state.get('model')
    if model is not None:
        try:
            proba = model.predict_proba(features_vector)[0]
            # Probability of Class 1 (Phishing)
            phish_prob = float(proba[1])
        except Exception as e:
            print(f"[Inference Error] Model prediction failed: {e}")
            phish_prob = compute_fallback_prob(features_dict)
    else:
        phish_prob = compute_fallback_prob(features_dict)

    # 3. Transparent Risk Tiering Policy
    # High Threat threshold: P(Phishing) >= 0.60
    # Suspicious threshold: 0.35 <= P(Phishing) < 0.60
    # Legitimate: P(Phishing) < 0.35
    if phish_prob >= 0.60:
        prediction = "PHISHING"
        risk_level = "HIGH"
        confidence = round(phish_prob, 4)
    elif phish_prob >= 0.35:
        prediction = "SUSPICIOUS"
        risk_level = "MODERATE"
        confidence = round(phish_prob, 4)
    else:
        prediction = "LEGITIMATE"
        risk_level = "LOW"
        confidence = round(1.0 - phish_prob, 4)

    # 4. Explainable AI & Security Directives
    explanations = generate_explanations(features_dict, prediction, confidence)
    recommendations = generate_recommendations(prediction, risk_level)

    from urllib.parse import urlparse
    domain = urlparse(url if '://' in url else 'https://' + url).netloc or 'unknown'

    return {
        "url": url,
        "domain": domain,
        "prediction": prediction,
        "confidence": confidence,
        "risk_level": risk_level,
        "features": features_dict,
        "explanations": explanations,
        "recommendations": recommendations,
        "model_name": state['metrics']['model_name'] if state['metrics'] else "RandomForestClassifier",
        "model_version": state['metrics']['model_version'] if state['metrics'] else "1.0.0"
    }

def compute_fallback_prob(features: dict) -> float:
    score = 0.0
    if features.get('has_ip_address', 0) == 1: score += 0.40
    if features.get('has_at_symbol', 0) == 1: score += 0.30
    if features.get('suspicious_keywords', 0) > 0: score += min(0.35, features['suspicious_keywords'] * 0.15)
    if features.get('subdomain_count', 0) >= 2: score += 0.20
    if features.get('is_shortened', 0) == 1: score += 0.20
    if features.get('has_https', 1) == 0: score += 0.15
    if features.get('url_length', 0) > 75: score += 0.15
    return min(0.99, max(0.05, score))

if __name__ == '__main__':
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
