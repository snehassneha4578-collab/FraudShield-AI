import json
import re
import sqlite3
import os
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(exist_ok=True)
DB_PATH = Path(os.getenv("DB_PATH", str(DATA_DIR / "fraudshield.db")))
DB_PATH.parent.mkdir(parents=True, exist_ok=True)

app = FastAPI(
    title="FraudShield AI",
    description="ScamTrace Intelligence - Digital Fraud Detection API",
    version="0.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",") if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class MessageRequest(BaseModel):
    text: str = Field(min_length=3, max_length=10000)


class URLRequest(BaseModel):
    url: str = Field(min_length=4, max_length=2048)


def get_connection():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    with get_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS scans (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                scan_type TEXT NOT NULL,
                original_input TEXT NOT NULL,
                risk_score INTEGER NOT NULL,
                classification TEXT NOT NULL,
                indicators TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)
        connection.commit()


initialize_database()


def classify_score(score):
    if score >= 65:
        return "Potentially Fraudulent"
    if score >= 30:
        return "Suspicious"
    return "Safe"


def extract_indicators(text):
    indicators = []

    phone_numbers = re.findall(
        r"(?<!\d)(?:\+91[\s-]?)?[6-9]\d{9}(?!\d)",
        text
    )
    for number in set(phone_numbers):
        indicators.append({
            "type": "phone",
            "value": number,
            "reason": "Phone number found in submitted content"
        })

    upi_ids = re.findall(
        r"\b[a-zA-Z0-9._-]+@[a-zA-Z]{2,}\b",
        text
    )
    for upi in set(upi_ids):
        indicators.append({
            "type": "upi",
            "value": upi,
            "reason": "UPI-like identifier found in submitted content"
        })

    domains = re.findall(
        r"(?i)\b(?:https?://)?(?:www\.)?([a-z0-9-]+(?:\.[a-z0-9-]+)+)",
        text
    )
    for domain in set(domains):
        indicators.append({
            "type": "domain",
            "value": domain.lower(),
            "reason": "Domain found in submitted content"
        })

    return indicators


def analyze_message(text):
    normalized = text.lower()
    score = 0
    findings = []

    rules = [
        (
            r"\b(urgent|immediately|act now|limited time|within 24 hours)\b",
            15,
            "Urgency or time-pressure language detected"
        ),
        (
            r"\b(otp|one time password|verification code)\b",
            20,
            "Message refers to a sensitive verification code"
        ),
        (
            r"\b(account suspended|account blocked|account will be closed)\b",
            25,
            "Account-threat language detected"
        ),
        (
            r"\b(prize|lottery|won|winner|reward|free gift)\b",
            15,
            "Unexpected reward or prize language detected"
        ),
        (
            r"\b(send money|transfer money|pay now|payment required)\b",
            20,
            "Payment pressure detected"
        ),
        (
            r"\b(password|bank details|card number|cvv)\b",
            25,
            "Sensitive financial or account information requested"
        ),
        (
            r"\b(verify your account|click here|update kyc)\b",
            20,
            "Account verification or click-through request detected"
        ),
        (
            r"\b(remote access|install this app|screen sharing)\b",
            20,
            "Remote access or app installation request detected"
        )
    ]

    for pattern, weight, explanation in rules:
        if re.search(pattern, normalized):
            score += weight
            findings.append(explanation)

    indicators = extract_indicators(text)

    if re.search(r"https?://|www\.", normalized):
        score += 15
        findings.append("A web link is present and should be inspected")

    score = min(score, 100)

    if not findings:
        findings.append("No configured suspicious patterns were detected")

    return {
        "risk_score": score,
        "classification": classify_score(score),
        "findings": findings,
        "indicators": indicators,
        "method": "Initial transparent rule-based baseline"
    }


def analyze_url_value(value):
    raw_url = value.strip()

    if not raw_url or any(char.isspace() for char in raw_url):
        raise HTTPException(status_code=400, detail="Please provide a valid URL or domain")

    candidate = raw_url if "://" in raw_url else "https://" + raw_url

    try:
        parsed = urlparse(candidate)
        hostname = parsed.hostname
        parsed.port
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid URL or port")

    if parsed.scheme not in ("http", "https") or not hostname:
        raise HTTPException(status_code=400, detail="Please provide a valid HTTP or HTTPS URL")

    hostname = hostname.lower().rstrip(".")
    labels = hostname.split(".")

    if (
        len(hostname) > 253
        or len(labels) < 2
        or any(
            not re.fullmatch(r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?", label)
            for label in labels
        )
    ):
        raise HTTPException(status_code=400, detail="Invalid domain name")

    hostname = hostname.lower()
    score = 0
    findings = []

    if parsed.scheme != "https":
        score += 15
        findings.append("URL does not use HTTPS")

    if re.match(r"^\d{1,3}(?:\.\d{1,3}){3}$", hostname):
        score += 30
        findings.append("URL uses an IP address instead of a domain name")

    if len(hostname) > 40:
        score += 10
        findings.append("Unusually long domain name")

    if hostname.count("-") >= 2:
        score += 10
        findings.append("Multiple hyphens in the domain")

    suspicious_words = [
        "login", "verify", "secure", "update",
        "wallet", "banking", "free", "prize",
        "account", "claim", "gift"
    ]

    matched_words = [word for word in suspicious_words if word in hostname]

    if matched_words:
        score += min(25, len(matched_words) * 10)
        findings.append(
            "Suspicious keywords in domain: " + ", ".join(matched_words)
        )

    if "@" in raw_url:
        score += 25
        findings.append("URL contains an @ symbol that may obscure its destination")

    if len(parsed.path) > 80:
        score += 10
        findings.append("Unusually long URL path")

    score = min(score, 100)

    if not findings:
        findings.append("No configured URL warning indicators were detected")

    indicators = [{
        "type": "domain",
        "value": hostname,
        "reason": "Domain extracted from submitted URL"
    }]

    return {
        "risk_score": score,
        "classification": classify_score(score),
        "findings": findings,
        "indicators": indicators,
        "domain": hostname,
        "method": "Initial transparent URL feature analysis"
    }


def save_scan(scan_type, original_input, result):
    created_at = datetime.now(timezone.utc).isoformat()

    with get_connection() as connection:
        cursor = connection.execute("""
            INSERT INTO scans (
                scan_type, original_input, risk_score,
                classification, indicators, created_at
            )
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            scan_type,
            original_input,
            result["risk_score"],
            result["classification"],
            json.dumps(result["indicators"]),
            created_at
        ))

        connection.commit()
        scan_id = cursor.lastrowid

    return {
        "scan_id": scan_id,
        "created_at": created_at
    }


@app.get("/")
def root():
    return {
        "name": "FraudShield AI",
        "module": "ScamTrace Intelligence",
        "version": "0.1.0",
        "status": "operational"
    }


@app.get("/health")
def health():
    return {"status": "healthy", "database": "connected"}


@app.post("/api/analyze/message")
def analyze_message_endpoint(request: MessageRequest):
    text = request.text.strip()

    if len(text) < 3:
        raise HTTPException(status_code=400, detail="Please enter at least 3 non-space characters")

    result = analyze_message(text)
    saved = save_scan("message", text, result)
    return {**result, **saved, "scan_type": "message"}


@app.post("/api/analyze/url")
def analyze_url_endpoint(request: URLRequest):
    url = request.url.strip()
    result = analyze_url_value(url)
    saved = save_scan("url", url, result)
    return {**result, **saved, "scan_type": "url"}


@app.get("/api/history")
def get_history(limit: int = 50):
    limit = max(1, min(limit, 200))

    with get_connection() as connection:
        rows = connection.execute("""
            SELECT id,
                   CASE
                       WHEN scan_type = 'message'
                            AND (
                                lower(trim(original_input)) LIKE 'http://%'
                                OR lower(trim(original_input)) LIKE 'https://%'
                            )
                       THEN 'url'
                       ELSE scan_type
                   END AS scan_type,
                   original_input, risk_score, classification, created_at
            FROM scans
            ORDER BY id DESC
            LIMIT ?
        """, (limit,)).fetchall()

    return {"total": len(rows), "scans": [dict(row) for row in rows]}


@app.get("/api/dashboard")
def get_dashboard():
    with get_connection() as connection:
        total = connection.execute(
            "SELECT COUNT(*) FROM scans"
        ).fetchone()[0]

        distribution = connection.execute("""
            SELECT classification, COUNT(*) AS count
            FROM scans
            GROUP BY classification
        """).fetchall()

        average = connection.execute(
            "SELECT AVG(risk_score) FROM scans"
        ).fetchone()[0]

    return {
        "total_scans": total,
        "average_risk_score": round(average or 0, 2),
        "classification_distribution": {
            row["classification"]: row["count"]
            for row in distribution
        }
    }


@app.get("/api/intelligence/graph")
def get_intelligence_graph():
    with get_connection() as connection:
        rows = connection.execute("""
            SELECT id, indicators
            FROM scans
            ORDER BY id DESC
            LIMIT 500
        """).fetchall()

    indicator_scans = {}

    for row in rows:
        try:
            indicators = json.loads(row["indicators"])
        except (TypeError, json.JSONDecodeError):
            continue

        for indicator in indicators:
            key = (indicator["type"], indicator["value"])
            indicator_scans.setdefault(key, set()).add(row["id"])

    nodes = []
    edges = []

    for (kind, value), scan_ids in indicator_scans.items():
        node_id = f"{kind}:{value}"
        nodes.append({
            "id": node_id,
            "type": kind,
            "label": value,
            "scan_count": len(scan_ids)
        })

    for (kind_a, value_a), scans_a in indicator_scans.items():
        for (kind_b, value_b), scans_b in indicator_scans.items():
            if (kind_a, value_a) >= (kind_b, value_b):
                continue

            shared = scans_a.intersection(scans_b)

            if shared:
                edges.append({
                    "source": f"{kind_a}:{value_a}",
                    "target": f"{kind_b}:{value_b}",
                    "shared_scans": len(shared)
                })

    return {
        "nodes": nodes,
        "edges": edges,
        "note": "Relationships indicate co-occurrence in submitted scans, not confirmed criminal links."
    }
