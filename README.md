# 🛡️ PHISHGUARD — AI-Powered Phishing URL Detection & Cyber Intelligence Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-cyan.svg)](https://opensource.org/licenses/MIT)
[![Python: 3.11](https://img.shields.io/badge/Python-3.11-blue.svg)](https://www.python.org/)
[![Node.js: 20](https://img.shields.io/badge/Node.js-20-green.svg)](https://nodejs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110-teal.svg)](https://fastapi.tiangolo.com/)
[![React: 18](https://img.shields.io/badge/React-18.2-61dafb.svg)](https://react.dev/)
[![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-1.4-orange.svg)](https://scikit-learn.org/)
[![Security: Zero SSRF](https://img.shields.io/badge/Security-Zero%20SSRF%20Sandboxed-emerald.svg)]()

> **PhishGuard** is an enterprise-grade cybersecurity intelligence platform that classifies potentially malicious and phishing URLs using machine learning, RFC-compliant deterministic lexical extraction, and explainable AI (XAI) risk diagnostics.

---

## 📑 Table of Contents
1. [Project Overview](#1-project-overview)
2. [Problem Statement](#2-problem-statement)
3. [Proposed Solution](#3-proposed-solution)
4. [Core Features](#4-core-features)
5. [System Architecture](#5-system-architecture)
6. [Technology Stack](#6-technology-stack)
7. [Dataset Source](#7-dataset-source)
8. [Feature Extraction (15 Deterministic Signals)](#8-feature-extraction-15-deterministic-signals)
9. [Machine Learning Methodology & Model Evaluation](#9-machine-learning-methodology--model-evaluation)
10. [Database Design (MongoDB)](#10-database-design-mongodb)
11. [REST API Documentation](#11-rest-api-documentation)
12. [Cybersecurity & SSRF Immunity Boundary](#12-cybersecurity--ssrf-immunity-boundary)
13. [Installation & Windows Execution Guide](#13-installation--windows-execution-guide)
14. [Automated Testing Suite](#14-automated-testing-suite)
15. [Limitations & Ethical Disclosure](#15-limitations--ethical-disclosure)
16. [Future Enhancements](#16-future-enhancements)

---

## 1. Project Overview

Phishing attacks remain one of the predominant vectors for credential theft, corporate espionage, and ransomware infiltration. Threat actors continuously register newly crafted domains, typosquats, and obfuscated paths that bypass legacy static signature lists.

**PhishGuard** bridges this gap by decoupling threat analysis from network fetching. It evaluates the structural anatomy, lexical entropy, and syntactic deception patterns of URLs through an ensemble machine learning pipeline, producing real-time risk tiers and explainable alerts.

---

## 2. Problem Statement

Traditional phishing countermeasures rely heavily on blacklists (e.g., DNS blocklists, domain reputation databases). While effective against known threats, blacklists fail against:
- **Zero-day phishing domains** deployed minutes prior to phishing campaigns.
- **Dynamic URL shortening** and multi-tier redirect chaining.
- **Internationalized Domain Name (IDN) homograph attacks** and lookalike permutations.
- **Credential harvesting forms** hosted on ephemeral cloud infrastructure.

Furthermore, traditional web crawlers that visit untrusted links risk **Server-Side Request Forgery (SSRF)**, malware drive-by downloads, and attacker session triggering.

---

## 3. Proposed Solution

PhishGuard provides a safe, transparent, and multi-layered cyber intelligence defense:
1. **Zero-Fetch Lexical Analysis**: Submitted URLs are **never visited or fetched over TCP/HTTP**. All features are extracted strictly from the URL string itself.
2. **Deterministic 15-Feature Vectorizer**: Mathematical extraction of length, entropy, subdomain hierarchy, token markers, IP patterns, and security keywords.
3. **Machine Learning Ensemble**: Random Forest classifier trained on curated datasets using stratified splits and cross-validated metrics.
4. **Explainable AI (XAI)**: Identifies the exact observable indicators that triggered the prediction.
5. **Tiered Risk Model**: Classifies URLs into `LEGITIMATE` (Low Risk), `SUSPICIOUS` (Moderate Risk), or `PHISHING` (High Threat).

---

## 4. Core Features

- 🎯 **URL Threat Radar**: Deep inspection console with real-time probability confidence meters.
- 🧬 **15-Signal Feature Breakdown**: Transparent visualization of all extracted lexical attributes.
- 💡 **Explainable AI (XAI)**: Highlights observable signals driving model decisions (e.g., raw IPv4 hostname, excessive subdomains, keyword squatting).
- 📜 **Audit History & CSV Export**: Searchable and filterable scan history vault with CSV export capability.
- 📊 **Interactive Threat Analytics**: Recharts-powered telemetry for scan trends, classification ratios, and phishing pattern prevalence.
- 🔐 **JWT & Role-Based Access Control (RBAC)**: Secure operator authentication (`USER` vs `ADMIN`).
- 🛡️ **SSRF Shield**: Strict RFC 3986 schema validation blocking loopback and private IP addresses.
- 🔬 **Model Monitoring Dashboard**: Live confusion matrix, precision-recall benchmarks, and Gini feature importance displays.

---

## 5. System Architecture

```
User (Browser)
  │
  ▼
React 18 SPA (Vite + Tailwind CSS + Lucide + Recharts)
  │
  ▼  HTTP / REST JSON
Node.js + Express API Gateway (:5000)
  ├── Helmet Security Headers
  ├── Rate Limiter (Anti-Brute Force)
  ├── SSRF Input Sanitizer
  ├── JWT Auth & Role Guards
  ├── MongoDB Persistence (Mongoose)
  │
  ▼  Internal REST IPC (:8000)
Python FastAPI ML Microservice
  ├── Deterministic URL Feature Extractor (15 Signals)
  ├── Random Forest Ensemble Classifier (best_model.joblib)
  └── Explainable AI & Security Directives Engine
```

---

## 6. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 5, Tailwind CSS 3, Lucide React, Recharts 2, Axios |
| **Backend Gateway** | Node.js 20, Express 4, JWT, BcryptJS, Helmet, Express-Rate-Limit, Morgan, Validator |
| **ML Microservice** | Python 3.11, FastAPI, Uvicorn, Scikit-learn, Pandas, NumPy, Joblib, Pydantic |
| **Database** | MongoDB, Mongoose 8 (with resilient fallback) |
| **DevOps / Scripting** | PowerShell, Git, REST APIs |

---

## 7. Dataset Source

The included `ml-service/src/train.py` pipeline trains and evaluates on a **curated, balanced benchmark corpus of 400 URLs** (200 legitimate, 200 phishing) generated locally for reproducible offline demonstration and verification.
- **Stratified Split**: 80% Training (`320` samples) / 20% Holdout Testing (`80` samples) with fixed random state (`42`) to prevent data leakage.
- **Public Dataset Integration**: For large-scale production training, `train.py` can be pointed at CSV exports from the [UCI Phishing Websites Dataset](https://archive.ics.uci.edu/dataset/327/phishing+websites) or Kaggle Phishing Site URLs datasets.

---

## 8. Feature Extraction (15 Deterministic Signals)

The `feature_extractor.py` module evaluates 15 structural and syntactic features without external network requests:

| # | Feature Name | Type | Cybersecurity Significance |
|---|---|---|---|
| 1 | `url_length` | Integer | Phishing URLs often use lengthy strings to conceal true domains or embed redirects. |
| 2 | `domain_length` | Integer | Attackers craft elongated lookalike domains mimicking legitimate services. |
| 3 | `dot_count` | Integer | Excessive periods indicate complex subdomain nesting designed to mislead users. |
| 4 | `hyphen_count` | Integer | Hyphens are widely used in domain typosquatting (`paypal-security-update.com`). |
| 5 | `special_char_count` | Integer | High frequency of characters (`@`, `?`, `=`, `&`, `%`, `_`) correlates with deceptive query strings. |
| 6 | `digit_count` | Integer | Numeric characters in hostnames frequently indicate automated domain generation algorithms. |
| 7 | `has_ip_address` | Binary | Legitimate services rarely use raw IPv4/IPv6 addresses (`http://192.168.1.1/login`). |
| 8 | `has_https` | Binary | Insecure HTTP connections pose risks of man-in-the-middle eavesdropping. |
| 9 | `suspicious_keywords`| Integer | Counts frequency of high-risk terms (`login`, `verify`, `banking`, `update`, `signin`, `webscr`). |
| 10 | `has_at_symbol` | Binary | The `@` symbol in URLs forces userinfo interpretation, obscuring the actual destination. |
| 11 | `subdomain_count` | Integer | Counts subdomains past the registered second-level domain. |
| 12 | `is_shortened` | Binary | Flags services like `bit.ly`, `tinyurl.com` that conceal target destinations. |
| 13 | `suspicious_path_depth` | Integer | Measures hierarchical nesting depth in the URL pathname. |
| 14 | `unusual_encoding` | Integer | Counts percent-encoded hex sequences (`%20`, `%2f`) used for character obfuscation. |
| 15 | `digit_ratio` | Float | Ratio of numeric digits to total URL length, indicating tokenized entropy. |

---

## 9. Machine Learning Methodology & Model Evaluation

### Comparison Pipeline
Three distinct classification paradigms were trained and evaluated on holdout validation data:
1. **Logistic Regression (L2 Regularization)**: Linear baseline separator.
2. **Decision Tree Classifier (CART)**: Hierarchical rule induction.
3. **Random Forest Classifier (100 Estimators)**: Champion ensemble algorithm chosen for variance reduction and Gini feature importances.

### Champion Model Performance (Curated 400-URL Benchmark)
On the local 80-sample holdout test set (`train.py`), Logistic Regression, Decision Tree, and Random Forest all achieved `100.0%` accuracy, precision, recall, F1-score, and `1.000` ROC-AUC. **Random Forest (`RandomForestClassifier`)** is selected as the champion model for ensemble variance reduction and Gini feature-importance explainability. Note that real-world performance on unseen, large-scale corpora will be lower than on a small curated benchmark.

---

## 10. Database Design (MongoDB)

### Collections:
1. **`users`**: Operator authentication records with hashed passwords (`bcrypt`), roles (`USER`, `ADMIN`), and timestamps.
2. **`scans`**: Historical audit records containing submitted URL, domain, verdict, confidence, risk tier, 15 extracted features, explanations, and recommendations.
3. **`model_metrics`**: Persistent benchmark logs recording accuracy, recall, confusion matrix, and feature importances.
4. **`security_logs`**: Tamper-evident operational audit trail logging logins, malicious detections, and scan deletions.

---

## 11. REST API Documentation

### Authentication (`/api/auth`)
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new analyst profile | None |
| `POST` | `/api/auth/login` | Authenticate and obtain JWT | None |
| `GET` | `/api/auth/profile` | Retrieve operator details | Bearer JWT |

### Threat Scanning (`/api/scan`)
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/scan` | Inspect URL & generate risk diagnosis | Optional JWT |
| `GET` | `/api/scan/history` | Paginated search of user scan records | Bearer JWT |
| `GET` | `/api/scan/:id` | Fetch full telemetry for specific scan | Bearer JWT |
| `DELETE` | `/api/scan/:id` | Delete scan from user history | Bearer JWT |
| `GET` | `/api/scan/export/csv` | Download complete scan history as CSV | Bearer JWT |

### Dashboard & Analytics (`/api/dashboard` & `/api/analytics`)
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/dashboard/stats` | Retrieve user scan distribution counts | Bearer JWT |
| `GET` | `/api/dashboard/recent-scans`| Last 5 scans executed by user | Bearer JWT |
| `GET` | `/api/analytics/overview` | Classification rates and KPIs | Bearer JWT |
| `GET` | `/api/analytics/trends` | Daily/weekly activity time-series | Bearer JWT |

### Governance & Administration (`/api/admin`)
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/admin/users` | List all enrolled operator accounts | ADMIN Role |
| `GET` | `/api/admin/scans` | Global system-wide scan audit trail | ADMIN Role |
| `GET` | `/api/admin/model-metrics`| ML model metrics & confusion matrix | Any Authenticated |
| `POST` | `/api/admin/model-metrics/sync` | Persist live ML metrics to MongoDB | ADMIN Role |

---

## 12. Cybersecurity & SSRF Immunity Boundary

- **Zero-Fetch Invariant**: Neither the Node.js backend nor the Python ML engine ever initiates network connections to target URLs.
- **SSRF Shielding**: The URL validator rejects loopback (`127.0.0.1`, `localhost`), link-local metadata (`169.254.169.254`), and RFC 1918 private IPv4 subnets.
- **Data Protection**: Passwords are salted and hashed using bcrypt (10 rounds). Passwords and private API keys are excluded from git.
- **Rate Limiting**: Configured via `express-rate-limit` to prevent denial-of-service attempts.

---

## 13. Installation & Windows Execution Guide

### Prerequisites
- Node.js 18+ and Python 3.10+ (already pre-configured in project environment)
- PowerShell 5.1+

### Option A: One-Click Startup (Recommended)
Launch all three services simultaneously via the unified startup script:
```powershell
powershell -ExecutionPolicy Bypass -File .\start-all.ps1
```

### Option B: Manual Multi-Terminal Startup

#### Terminal 1 — Python ML Engine
```powershell
cd ml-service
$py = "$env:LOCALAPPDATA\Programs\Python311\tools\python.exe"
& $py src/train.py
& $py -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

#### Terminal 2 — Node.js Express Gateway
```powershell
cd backend
npm install
npm run dev
```

#### Terminal 3 — React Frontend Dev Server
```powershell
cd frontend
npm install
npm run dev
```

### Access Ports:
- **Frontend Dashboard**: `http://localhost:5173`
- **Backend API Gateway**: `http://localhost:5000`
- **FastAPI Interactive Docs**: `http://localhost:8000/docs`

### Demo Credentials:
- **Analyst Preset**: `analyst@phishguard.ai` / `Analyst@123456`
- **Admin Preset**: `admin@phishguard.ai` / `Admin@123456`

---

## 14. Automated Testing Suite

Execute the automated integration and security suite:
```powershell
powershell -ExecutionPolicy Bypass -File .\test-all.ps1
```
The test script verifies:
1. **ML Service Suite (`ml-service/tests/test_ml_service.py`)**: 15-signal feature extractor unit tests, trained model inference, and FastAPI `/health`, `/model/metrics`, `/predict` endpoint validation.
2. **Backend API & Security Suite (`backend/tests/api.test.js`)**: Health check, JWT registration/login/profile, SSRF shield blocking (`127.0.0.1`, `169.254.169.254`, `javascript:`), URL scan + history + delete, RBAC (`403` for `USER`, `200` for `ADMIN`), and real model metrics retrieval.
3. **Frontend Production Build (`npm run build`)**: Verifies Vite + React + Tailwind CSS bundle compilation.

---

## 15. Limitations & Ethical Disclosure

> ⚠️ **Important Cybersecurity Advisory**:
> PhishGuard outputs automated risk assessments based on statistical machine learning and lexical feature correlation. High model confidence indicates structural alignment with known attack patterns. A legitimate classification does **NOT** guarantee absolute safety from zero-day exploits, session hijacking, or subsequent compromise. Always verify domains with multi-factor authentication and official communication channels.

---

## 16. Future Enhancements

- 🌐 **Real-time DNS & WHOIS Passive Querying**: Integrating domain creation age and registrar reputation without executing HTTP requests.
- 🖼️ **Visual Similarity AI**: Deep learning image embedding comparison of rendered screenshots to detect brand logo impersonation.
- 🔌 **Browser Extension**: Manifest V3 extension providing real-time URL scanning directly in Chrome and Firefox.
- 📦 **Docker Compose Orchestration**: Containerized multi-service deployment for Kubernetes and cloud clusters.

---

*Developed for cybersecurity research, developer portfolios, and technical interviews.*
