# 🛡️ FraudShield AI — ScamTrace Intelligence

<p align="center">
  <img src="docs/images/01-fraudshield-ai-cover.png" alt="FraudShield AI Cover" width="100%">
</p>

<p align="center">
  <strong>🔍 Think Before You Click. Stay Alert. Stay Protected.</strong>
</p>

<p align="center">
  <a href="https://fraud-shield-ai-liard.vercel.app">
    <img src="https://img.shields.io/badge/🚀_LIVE_DEMO-Visit_Application-16A34A?style=for-the-badge" alt="Live Demo">
  </a>
  <a href="https://github.com/snehassneha4578-collab/FraudShield-AI">
    <img src="https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github" alt="GitHub">
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black">
  <img src="https://img.shields.io/badge/TypeScript-Enabled-3178C6?style=flat-square&logo=typescript&logoColor=white">
  <img src="https://img.shields.io/badge/Python-FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white">
  <img src="https://img.shields.io/badge/Database-SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white">
  <img src="https://img.shields.io/badge/Deployment-Vercel-black?style=flat-square&logo=vercel">
  <img src="https://img.shields.io/badge/Backend-Render-46E3B7?style=flat-square&logo=render&logoColor=black">
</p>

---

## 🌐 Introduction

**FraudShield AI — ScamTrace Intelligence** is a web-based security analysis platform designed to help users identify suspicious messages, inspect potentially dangerous URLs, and understand digital threats.

Online scams and phishing attempts frequently use urgency, misleading account warnings, impersonation, and requests for sensitive information.

FraudShield AI helps users think before they click by analyzing submitted content, assigning risk scores, identifying warning indicators, and providing actionable security recommendations.

## ✨ Project Overview

FraudShield AI combines a modern React frontend with a Python FastAPI backend to deliver an interactive threat-analysis experience.

| Feature | Description |
|---|---|
| 🔍 Message Scanner | Identifies suspicious language and warning patterns |
| 🔗 URL Inspector | Analyzes submitted URLs and extracts domains |
| ⚠️ Risk Assessment | Provides risk scores and threat classifications |
| 🧩 Indicator Extraction | Identifies relevant domains and indicators |
| 📊 Security Dashboard | Displays scan statistics and recent activity |
| 🕘 Scan History | Maintains a view of previously submitted analyses |
| 🕸️ ScamTrace Intelligence | Visualizes indicator co-occurrence |

## 🚀 Live Application

<p align="center">
  <a href="https://fraud-shield-ai-liard.vercel.app">
    <img src="https://img.shields.io/badge/OPEN_LIVE_APPLICATION-FraudShield_AI-16A34A?style=for-the-badge&logo=vercel&logoColor=white">
  </a>
</p>

| Component | Live URL |
|---|---|
| 🌐 Frontend | https://fraud-shield-ai-liard.vercel.app |
| ⚙️ Backend API | https://fraudshield-ai-q6v5.onrender.com |
| 💚 API Health | https://fraudshield-ai-q6v5.onrender.com/health |
| 💻 GitHub | https://github.com/snehassneha4578-collab/FraudShield-AI |

## 📊 Dashboard Overview

The Overview dashboard gives users a quick picture of recorded security analyses, including total scans, average risk, suspicious activity, and high-risk detections.

<p align="center">
  <img src="docs/images/02-dashboard-overview.png" alt="FraudShield AI live dashboard" width="100%">
  <br>
  <em>Live application — Overview dashboard</em>
</p>

### Verified Dashboard Snapshot

| 📈 Metric | Result |
|---|---:|
| Total Scans | **2** |
| Average Risk | **42.5 / 100** |
| Suspicious | **1** |
| High Risk | **1** |

These are the verified demonstration values at the time of capture, not permanent project-wide statistics.

## 🔐 Core Features

### 1. 🔍 Security Scanner

Analyze suspicious text messages and URLs using dedicated scanning modes.

<p align="center">
  <img src="docs/images/03-security-scanner.png" alt="Security Scanner interface" width="100%">
</p>

**Message Analysis**
- Detects urgency and time-pressure language.
- Identifies references to OTPs and sensitive information.
- Highlights suspicious account-verification requests.
- Finds potentially concerning links.

**URL Analysis**
- Inspects submitted URLs.
- Extracts domain information.
- Evaluates patterns using the current detection baseline.
- Displays a risk score and recommended next steps.

### 2. 🕸️ ScamTrace Intelligence

Explore extracted indicators and relationships between indicators appearing together in submitted scans.

<p align="center">
  <img src="docs/images/04-scamtrace-intelligence.png" alt="ScamTrace Intelligence graph" width="100%">
</p>

**Capabilities**
- Indicator extraction.
- Domain-focused intelligence.
- Co-occurrence visualization.
- Scan-based indicator exploration.

> **Important:** Co-occurrence represents indicators appearing together in submitted data. It does not prove criminal association or establish malicious activity.

### 3. 🕘 Scan History

Review previously submitted security analyses.

<p align="center">
  <img src="docs/images/05-scan-history.png" alt="Scan History interface" width="100%">
</p>

History displays:
- Scan identifier
- Analysis type
- Risk score
- Classification
- Date and time

This helps users review and compare previous results.

## 🏗️ System Architecture

<p align="center">
  <img src="docs/images/06-system-architecture.png" alt="FraudShield AI system architecture" width="100%">
</p>

### Architecture Components

| Layer | Technology | Responsibility |
|---|---|---|
| 🎨 Frontend | React, TypeScript, Vite | User interface |
| ⚙️ Backend | Python, FastAPI | API and analysis logic |
| 📋 Validation | Pydantic | Request validation |
| 🗄️ Database | SQLite | Scan record storage |
| ☁️ Frontend Hosting | Vercel | Application deployment |
| ☁️ Backend Hosting | Render | API deployment |

## 🔄 Threat Detection Workflow

<p align="center">
  <img src="docs/images/07-threat-detection-workflow.png" alt="Threat detection workflow" width="100%">
</p>

1. 👤 User submits a suspicious message or URL.
2. 📡 Frontend sends the request to the backend.
3. ✅ Backend validates the submitted content.
4. 🔍 Detection logic evaluates suspicious patterns.
5. 📊 Risk score, classification, findings, and indicators are generated.
6. 🗄️ Analysis is stored in SQLite.
7. 📱 Results are returned to the frontend.
8. 📈 Dashboard, history, and intelligence views display available information.

## ⚖️ Risk Assessment

The current application uses a **transparent rule-based detection baseline**.

Each analysis can return:

- Numerical risk score.
- Safe, Suspicious, or Potentially Fraudulent classification.
- Detection findings.
- Extracted indicators.
- Recommended next steps.

The detection engine is currently rule-based, not a trained machine-learning model. Results are automated guidance and may produce false positives or false negatives. A Safe classification does not guarantee that content is trustworthy.

## 🧰 Technology Stack

<p align="center">
  <img src="https://skillicons.dev/icons?i=react,ts,vite,python,fastapi,sqlite,git,github" alt="Technology stack icons">
</p>

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite, CSS |
| Backend | Python, FastAPI, Uvicorn |
| Validation | Pydantic |
| Database | SQLite |
| Version Control | Git, GitHub |
| Deployment | Vercel, Render |

## 📂 Project Structure

```text
FraudShield-AI/
│
├── backend/
│   ├── app/
│   │   └── main.py
│   ├── data/
│   │   └── fraudshield.db
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
│
├── docs/
│   └── images/
│       ├── 01-fraudshield-ai-cover.png
│       ├── 02-dashboard-overview.png
│       ├── 03-security-scanner.png
│       ├── 04-scamtrace-intelligence.png
│       ├── 05-scan-history.png
│       ├── 06-system-architecture.png
│       ├── 07-threat-detection-workflow.png
│       └── 08-fraudshield-ai-footer.png
│
└── README.md
```

## ⚡ Getting Started

### Prerequisites

- Python
- Node.js and npm
- Git

### 1. Clone Repository

```bash
git clone https://github.com/snehassneha4578-collab/FraudShield-AI.git
cd FraudShield-AI
```

### 2. Run Backend

```powershell
cd backend

python -m venv venv
.\venv\Scripts\Activate.ps1

pip install -r requirements.txt

uvicorn app.main:app --reload
```

Backend:

```text
http://127.0.0.1:8000
```

### 3. Run Frontend

Open another terminal:

```powershell
cd frontend

npm install
npm run dev
```

Frontend:

```text
http://localhost:5173
```

The local frontend uses `http://127.0.0.1:8000` as its default backend URL.

## 🔌 API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Backend health |
| POST | `/api/analyze/message` | Message analysis |
| POST | `/api/analyze/url` | URL analysis |
| GET | `/api/dashboard` | Dashboard statistics |
| GET | `/api/history` | Scan history |
| GET | `/api/intelligence/graph` | Indicator graph data |

## ☁️ Deployment Configuration

**Frontend environment variable**

```text
VITE_API_BASE_URL=https://fraudshield-ai-q6v5.onrender.com
```

**Backend environment variables**

```text
CORS_ORIGINS
DB_PATH
```

- `CORS_ORIGINS` configures allowed frontend origins.
- `DB_PATH` optionally specifies the SQLite database path.

**Hosting**
- Frontend: Vercel
- Backend: Render

**Storage consideration:** The current Render deployment uses SQLite. Data stored on an ephemeral filesystem may be lost when an instance is replaced or redeployed. Persistent storage or a managed database is recommended for long-term production use. Free Render instances may also spin down after inactivity, delaying the first request.

## 🔮 Future Enhancements

- 🤖 Integration of trained machine-learning models.
- 🌍 Trusted external threat-intelligence integration.
- 🎯 Improved phishing and URL reputation analysis.
- 🗄️ Persistent production database.
- 📊 Advanced security analytics and reporting.
- 🕸️ Enhanced indicator correlation and investigation.

## ⚠️ Security Disclaimer

FraudShield AI is an assistance tool for preliminary security analysis. It does not replace professional cybersecurity investigation, antivirus software, or official verification.

Never share passwords, OTPs, banking credentials, or sensitive personal information in response to suspicious messages. Verify requests through official channels.

## 🖼️ Project Preview

<p align="center">
  <img src="docs/images/08-fraudshield-ai-footer.png" alt="FraudShield AI closing visual" width="100%">
</p>

<p align="center">
  <strong>🛡️ FraudShield AI — ScamTrace Intelligence</strong>
  <br>
  <em>Think before you click. Stay alert. Stay protected.</em>
</p>

<p align="center">
  <a href="https://fraud-shield-ai-liard.vercel.app">🚀 Live Demo</a> ·
  <a href="https://github.com/snehassneha4578-collab/FraudShield-AI">⭐ GitHub Repository</a>
</p>

---

<p align="center">
  <sub>Built to encourage safer digital interactions.</sub>
</p>
