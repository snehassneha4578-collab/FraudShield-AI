# FraudShield AI — ScamTrace Intelligence

<p align="center">
  <img src="docs/images/01-fraudshield-ai-cover.png" alt="FraudShield AI — ScamTrace Intelligence cover" width="100%">
</p>

<p align="center">
  <strong>Think before you click. Stay alert. Stay protected.</strong>
</p>

<p align="center">
  An intelligent security analysis platform for identifying suspicious messages, inspecting URLs, assessing potential digital threats, and exploring connected indicators.
</p>

<p align="center">
  <a href="https://fraud-shield-ai-liard.vercel.app"><strong>Live Application</strong></a> ·
  <a href="https://fraudshield-ai-q6v5.onrender.com/health"><strong>Backend Health</strong></a> ·
  <a href="https://github.com/snehassneha4578-collab/FraudShield-AI"><strong>GitHub Repository</strong></a>
</p>

---

## Introduction

Online scams, phishing messages, suspicious links, and digital impersonation continue to create risks for individuals and organizations. Fraudulent messages often use urgency, misleading account warnings, and requests for sensitive information to manipulate users.

**FraudShield AI — ScamTrace Intelligence** is a web-based security analysis platform designed to help users examine suspicious messages and URLs before interacting with them.

The application analyzes submitted content using a transparent rule-based detection baseline, assigns a risk score, identifies potential warning indicators, and presents recommendations to help users make safer decisions.

## Project Overview

FraudShield AI combines a React-based frontend with a Python FastAPI backend to provide an interactive security analysis experience.

Users can:

- Analyze suspicious text messages.
- Inspect URLs and identify associated domains.
- Receive automated risk scores and classifications.
- Review detection findings and extracted indicators.
- View previous analyses through Scan History.
- Monitor scan statistics through the Overview dashboard.
- Explore indicators and their co-occurrence through ScamTrace Intelligence.

The platform is designed to make basic threat assessment understandable through clear results and an accessible interface.

## Live Application

| Component | Link |
|---|---|
| Frontend application | https://fraud-shield-ai-liard.vercel.app |
| Backend API | https://fraudshield-ai-q6v5.onrender.com |
| API health endpoint | https://fraudshield-ai-q6v5.onrender.com/health |
| GitHub repository | https://github.com/snehassneha4578-collab/FraudShield-AI |

**Deployment architecture**

- Frontend: Vercel
- Backend: Render
- Database: SQLite

## Dashboard Overview

The Overview dashboard provides a summary of recorded security analyses, including total scans, average risk score, suspicious activity, and high-risk detections.

<p align="center">
  <img src="docs/images/02-dashboard-overview.png" alt="FraudShield AI live dashboard showing total scans, average risk, suspicious scans and high-risk scans" width="100%">
</p>

**Verified dashboard example at the time of capture:**

| Metric | Value |
|---|---:|
| Total scans | 2 |
| Average risk score | 42.5 / 100 |
| Suspicious | 1 |
| High Risk | 1 |

The dashboard also displays the latest analysis result and recent activity.

These figures represent the recorded demonstration data at the time of capture, not permanent or continuously updated project statistics.

## Key Features

### 1. Security Scanner

Analyze suspicious messages and URLs through separate scanning modes.

<p align="center">
  <img src="docs/images/03-security-scanner.png" alt="FraudShield AI security scanner interface" width="100%">
</p>

**Message analysis**
- Examines submitted text for suspicious language and warning patterns.
- Detects urgency and time-pressure indicators.
- Identifies references to sensitive information such as OTPs.
- Highlights requests to verify accounts or follow links.

**URL analysis**
- Inspects submitted URLs.
- Extracts domain indicators.
- Evaluates suspicious patterns using the current detection baseline.
- Provides a risk assessment and recommended next steps.

### 2. ScamTrace Intelligence

ScamTrace Intelligence provides an indicator-focused view of analyzed content.

<p align="center">
  <img src="docs/images/04-scamtrace-intelligence.png" alt="ScamTrace Intelligence indicator analysis and relationship graph" width="100%">
</p>

The intelligence view helps users explore extracted indicators, including domains, and examine relationships based on indicators appearing together across submitted scans.

**Important:** A displayed relationship represents co-occurrence in submitted data. It does not establish that two indicators belong to the same criminal organization or prove malicious activity.

### 3. Scan History

Review previously submitted analyses in one place.

<p align="center">
  <img src="docs/images/05-scan-history.png" alt="FraudShield AI scan history with scan types, risk scores, classifications and dates" width="100%">
</p>

The history view displays:
- Scan identifier
- Analysis type (message or URL)
- Risk score
- Classification
- Date and time

This allows users to review previous assessments and compare results.

## System Architecture

The project uses a frontend-backend architecture. The React application communicates with the FastAPI backend through HTTP API requests. The backend performs analysis, stores scan records in SQLite, and provides dashboard, history, and intelligence data.

<p align="center">
  <img src="docs/images/06-system-architecture.png" alt="FraudShield AI frontend, backend API and database system architecture" width="100%">
</p>

**Architecture components**

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | React, TypeScript, Vite | User interface and analysis workflows |
| Backend | Python, FastAPI | API handling and threat analysis |
| Validation | Pydantic | Request data validation |
| Database | SQLite | Scan record storage |
| Deployment | Vercel and Render | Frontend and backend hosting |

## Threat Detection Workflow

The application follows a straightforward analysis workflow.

<p align="center">
  <img src="docs/images/07-threat-detection-workflow.png" alt="FraudShield AI threat detection and analysis workflow" width="100%">
</p>

1. The user selects message analysis or URL inspection.
2. The submitted content is sent to the backend API.
3. The backend validates the request.
4. The detection logic evaluates the submitted content.
5. A risk score, classification, findings, and indicators are generated.
6. The analysis is stored in the SQLite database.
7. The result is returned to the frontend.
8. Dashboard, history, and intelligence views display the available information.

## Risk Assessment

The current implementation uses a transparent rule-based baseline.

The analysis produces:
- A numerical risk score.
- A classification such as Safe, Suspicious, or Potentially Fraudulent.
- Detection findings.
- Extracted indicators where available.
- Recommended next steps.

Risk assessments are automated guidance and should not be treated as definitive proof that a message or website is safe or malicious.

**The current detection engine is rule-based; it is not a trained machine-learning model.**

## Technology Stack

**Frontend**
- React
- TypeScript
- Vite
- CSS

**Backend**
- Python
- FastAPI
- Uvicorn
- Pydantic

**Database**
- SQLite

**Deployment**
- Vercel
- Render
- GitHub

## Project Structure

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

## Getting Started

### Prerequisites

- Python
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/snehassneha4578-collab/FraudShield-AI.git
cd FraudShield-AI
```

### 2. Start the backend

Open a terminal:

```powershell
cd backend

python -m venv venv
.\venv\Scripts\Activate.ps1

pip install -r requirements.txt

uvicorn app.main:app --reload
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

API health check:

```text
http://127.0.0.1:8000/health
```

### 3. Start the frontend

Open another terminal:

```powershell
cd frontend

npm install
npm run dev
```

The Vite development server will display its local URL, usually:

```text
http://localhost:5173
```

The local frontend uses the backend at `http://127.0.0.1:8000` by default.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Backend health check |
| POST | `/api/analyze/message` | Analyze a text message |
| POST | `/api/analyze/url` | Analyze a URL |
| GET | `/api/dashboard` | Retrieve dashboard metrics |
| GET | `/api/history` | Retrieve scan history |
| GET | `/api/intelligence/graph` | Retrieve indicator intelligence data |

## Deployment Configuration

The deployed frontend communicates with the Render backend through the environment variable:

```text
VITE_API_BASE_URL=https://fraudshield-ai-q6v5.onrender.com
```

The backend uses the following environment variables:

```text
CORS_ORIGINS
DB_PATH
```

`CORS_ORIGINS` specifies the allowed frontend origins. `DB_PATH` optionally specifies the SQLite database location.

The deployed backend is hosted on Render's free service. Free instances may spin down after inactivity, resulting in a delay on the first request.

**Storage note:** SQLite data on an ephemeral Render filesystem may not persist across instance replacements or redeployments. Persistent storage should be configured before relying on the deployed service for long-term records.

## Current Scope and Limitations

- Detection is based on transparent rules and patterns, not a trained ML model.
- Automated risk scores are indicative and may produce false positives or false negatives.
- A Safe classification is not a guarantee that a URL or message is trustworthy.
- Indicator co-occurrence does not prove a real-world relationship.
- The current deployment uses SQLite, with persistence limitations on ephemeral hosting.
- Users should independently verify suspicious requests through official channels and never share OTPs, passwords, or other sensitive information.

## Future Improvements

- Expand threat detection patterns and analysis coverage.
- Integrate trusted threat-intelligence sources.
- Evaluate and introduce trained machine-learning models.
- Improve URL reputation and phishing detection.
- Add persistent production database storage.
- Enhance indicator correlation and investigation capabilities.
- Add richer reporting and security analytics.

## Screenshots and Documentation

The `docs/images/` directory contains the application screenshots, architecture illustration, and workflow illustration used throughout this README.

The images are arranged in numerical order to keep the project documentation organized and easy to maintain.

## Project Preview

<p align="center">
  <img src="docs/images/08-fraudshield-ai-footer.png" alt="FraudShield AI project closing visual" width="100%">
</p>

<p align="center">
  <strong>FraudShield AI — ScamTrace Intelligence</strong><br>
  Stay alert. Stay protected.
</p>

---

<p align="center">
  Built to encourage safer digital interactions.
</p>
