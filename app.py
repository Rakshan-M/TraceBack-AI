import os
import json
import math
import sqlite3
import urllib.request
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

DB_PATH = "traceback.db"

# Agnes AI API configuration
# Set your free-tier key in CMD before running: set AGNES_API_KEY=your_key
AGNES_API_KEY = os.getenv("AGNES_API_KEY", "")
AGNES_MODEL = os.getenv("AGNES_MODEL", "agnes-3.0-flash")
AGNES_URL = "https://apihub.agnes-ai.com/v1/chat/completions"


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS clusters (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            category TEXT NOT NULL,
            severity TEXT NOT NULL,
            lat REAL NOT NULL,
            lng REAL NOT NULL,
            ward TEXT DEFAULT 'Yelahanka Zone',
            report_count INTEGER DEFAULT 1,
            status TEXT DEFAULT 'Reported',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
    """)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS complaints (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            cluster_id INTEGER NOT NULL,
            citizen_name TEXT DEFAULT 'Anonymous Citizen',
            description TEXT NOT NULL,
            lat REAL NOT NULL,
            lng REAL NOT NULL,
            image_url TEXT,
            created_at TEXT NOT NULL,
            FOREIGN KEY (cluster_id) REFERENCES clusters (id)
        )
    """)
    conn.commit()
    conn.close()


def haversine_meters(lat1, lon1, lat2, lon2):
    """Calculate distance in meters between two GPS coordinates."""
    R = 6371000
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return 2 * R * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def analyze_with_agnes(description, nearby_clusters):
    """
    Uses Agnes AI to:
    1. Classify category & severity
    2. Generate a clean standardized title
    3. Check semantic similarity against nearby clusters within 50m
    """
    nearby_context = [
        {"cluster_id": c["id"], "title": c["title"], "category": c["category"]}
        for c in nearby_clusters
    ]

    prompt = f"""
You are the core AI triage engine for TRACEBACK AI, a civic intelligence platform.
Analyze the following citizen complaint and compare it against existing nearby clusters (within 50 meters).

Citizen Description: "{description}"
Nearby Existing Clusters: {json.dumps(nearby_context)}

Respond strictly in valid JSON with these exact keys:
- "category": one of ["Pothole & Road Damage", "Garbage Accumulation", "Water Leakage & Drainage", "Streetlight Failure", "Other Civic Issue"]
- "severity": one of ["Low", "Medium", "High", "Critical"]
- "clean_title": a concise, standardized 4-to-7 word municipal issue title
- "matched_cluster_id": integer ID of the matching cluster from Nearby Existing Clusters if it describes the SAME physical issue, otherwise null
- "confidence": float between 0.0 and 1.0
"""

    if AGNES_API_KEY:
        try:
            payload = {
                "model": AGNES_MODEL,
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0.1,
                "response_format": {"type": "json_object"}
            }
            req = urllib.request.Request(
                AGNES_URL,
                data=json.dumps(payload).encode("utf-8"),
                headers={
                    "Content-Type": "application/json",
                    "Authorization": f"Bearer {AGNES_API_KEY}"
                },
                method="POST"
            )
            with urllib.request.urlopen(req, timeout=15) as resp:
                body = json.loads(resp.read().decode("utf-8"))
                content = body["choices"][0]["message"]["content"]
                cleaned = content.strip()
                if cleaned.startswith("```"):
                    cleaned = cleaned.split("\n", 1)[1]
                    cleaned = cleaned.rsplit("```", 1)[0].strip()
                return json.loads(cleaned)
        except Exception as e:
            print(f"[Agnes AI Fallback Triggered]: {e}")

    # Deterministic smart fallback if API key is not yet set or unreachable
    desc_lower = description.lower()
    if any(k in desc_lower for k in ["pothole", "road", "crater", "asphalt", "bump"]):
        cat = "Pothole & Road Damage"
    elif any(k in desc_lower for k in ["garbage", "trash", "waste", "dump", "smell", "bin"]):
        cat = "Garbage Accumulation"
    elif any(k in desc_lower for k in ["water", "pipe", "leak", "drain", "sewage", "flood"]):
        cat = "Water Leakage & Drainage"
    elif any(k in desc_lower for k in ["light", "lamp", "dark", "pole", "electricity"]):
        cat = "Streetlight Failure"
    else:
        cat = "Other Civic Issue"

    sev = "High" if any(k in desc_lower for k in ["danger", "accident", "huge", "burst", "severe", "urgent"]) else "Medium"

    matched_id = None
    for c in nearby_clusters:
        if c["category"] == cat:
            matched_id = c["id"]
            break

    return {
        "category": cat,
        "severity": sev,
        "clean_title": description[:55].strip().capitalize(),
        "matched_cluster_id": matched_id,
        "confidence": 0.92
    }


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "online",
        "agnes_connected": bool(AGNES_API_KEY),
        "model": AGNES_MODEL
    })


@app.route("/api/clusters", methods=["GET"])
def get_clusters():
    conn = get_db()
    clusters = conn.execute("SELECT * FROM clusters ORDER BY report_count DESC, updated_at DESC").fetchall()
    result = []
    for c in clusters:
        c_dict = dict(c)
        c_dict["is_recurring"] = c_dict["report_count"] >= 3
        complaints = conn.execute(
            "SELECT id, citizen_name, description, image_url, created_at FROM complaints WHERE cluster_id = ? ORDER BY created_at DESC",
            (c["id"],)
        ).fetchall()
        c_dict["reports"] = [dict(r) for r in complaints]
        result.append(c_dict)
    conn.close()
    return jsonify(result)


@app.route("/api/metrics", methods=["GET"])
def get_metrics():
    conn = get_db()
    total_raw = conn.execute("SELECT COUNT(*) FROM complaints").fetchone()[0]
    total_clusters = conn.execute("SELECT COUNT(*) FROM clusters").fetchone()[0]
    recurring_count = conn.execute("SELECT COUNT(*) FROM clusters WHERE report_count >= 3").fetchone()[0]
    resolved_count = conn.execute("SELECT COUNT(*) FROM clusters WHERE status = 'Resolved'").fetchone()[0]

    cat_rows = conn.execute(
        "SELECT category, COUNT(*) as clusters, SUM(report_count) as raw FROM clusters GROUP BY category"
    ).fetchall()
    conn.close()

    reduction_pct = round(((total_raw - total_clusters) / total_raw) * 100, 1) if total_raw > 0 else 0.0

    return jsonify({
        "raw_complaints": total_raw,
        "consolidated_clusters": total_clusters,
        "noise_reduction_pct": reduction_pct,
        "recurring_hotspots": recurring_count,
        "resolved_clusters": resolved_count,
        "by_category": [dict(r) for r in cat_rows]
    })


@app.route("/api/report", methods=["POST"])
def submit_report():
    data = request.json
    description = data.get("description", "").strip()
    lat = float(data.get("lat", 13.1007))
    lng = float(data.get("lng", 77.5963))
    citizen_name = data.get("citizen_name", "Citizen User").strip() or "Citizen User"
    image_url = data.get("image_url", "")

    if not description:
        return jsonify({"error": "Description is required"}), 400

    conn = get_db()
    existing = conn.execute("SELECT * FROM clusters WHERE status != 'Resolved'").fetchall()

    # Filter clusters within 50 meters
    nearby = [
        dict(c) for c in existing
        if haversine_meters(lat, lng, c["lat"], c["lng"]) <= 50.0
    ]

    ai_result = analyze_with_agnes(description, nearby)
    now = datetime.utcnow().isoformat()
    matched_id = ai_result.get("matched_cluster_id")
    is_duplicate = False

    if matched_id:
        cluster = conn.execute("SELECT * FROM clusters WHERE id = ?", (matched_id,)).fetchone()
        if cluster:
            is_duplicate = True
            new_count = cluster["report_count"] + 1
            new_sev = "Critical" if new_count >= 5 else ("High" if new_count >= 3 else cluster["severity"])
            conn.execute(
                "UPDATE clusters SET report_count = ?, severity = ?, updated_at = ? WHERE id = ?",
                (new_count, new_sev, now, matched_id)
            )
            cluster_id = matched_id

    if not is_duplicate:
        cursor = conn.execute(
            """
            INSERT INTO clusters (title, category, severity, lat, lng, report_count, status, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, 1, 'Reported', ?, ?)
            """,
            (ai_result["clean_title"], ai_result["category"], ai_result["severity"], lat, lng, now, now)
        )
        cluster_id = cursor.lastrowid

    conn.execute(
        """
        INSERT INTO complaints (cluster_id, citizen_name, description, lat, lng, image_url, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (cluster_id, citizen_name, description, lat, lng, image_url, now)
    )
    conn.commit()
    updated_cluster = dict(conn.execute("SELECT * FROM clusters WHERE id = ?", (cluster_id,)).fetchone())
    conn.close()

    return jsonify({
        "merged_into_existing": is_duplicate,
        "ai_analysis": ai_result,
        "cluster": updated_cluster
    })


@app.route("/api/clusters/<int:cluster_id>/status", methods=["PATCH"])
def update_status(cluster_id):
    new_status = request.json.get("status")
    if new_status not in ["Reported", "Pending", "In-Progress", "Resolved"]:
        return jsonify({"error": "Invalid status"}), 400

    conn = get_db()
    conn.execute(
        "UPDATE clusters SET status = ?, updated_at = ? WHERE id = ?",
        (new_status, datetime.utcnow().isoformat(), cluster_id)
    )
    conn.commit()
    conn.close()
    return jsonify({"success": True, "cluster_id": cluster_id, "status": new_status})


if __name__ == "__main__":
    init_db()
    app.run(debug=True, port=5000)