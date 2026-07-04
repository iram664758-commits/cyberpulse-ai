from fastapi import APIRouter, Depends
from config.db import db
from utils.log_generator import generate_fake_logs
from utils.detection_engine import analyze_logs
from utils.ai_analyzer import analyze_incident
from utils.geo_lookup import get_geo_location
from auth.auth_dependency import get_current_user

router = APIRouter(prefix="/api/logs", tags=["Logs"])

logs_collection = db["logs"]


@router.post("/generate")
def generate_logs(count: int = 20, current_user: dict = Depends(get_current_user)):
    new_logs = generate_fake_logs(count)
    logs_collection.insert_many(new_logs)
    return {"message": f"{count} fake logs generated"}


@router.get("/")
def get_logs(current_user: dict = Depends(get_current_user)):
    logs = list(logs_collection.find({}, {"_id": 0}).sort("timestamp", -1).limit(100))
    return logs


@router.get("/detect")
def detect_threats(current_user: dict = Depends(get_current_user)):
    logs = list(logs_collection.find({}, {"_id": 0}).sort("timestamp", -1).limit(200))
    alerts = analyze_logs(logs)
    return alerts


@router.post("/analyze")
def analyze_alert(alert: dict, current_user: dict = Depends(get_current_user)):
    result = analyze_incident(alert)
    return result


@router.get("/geo")
def get_geo_alerts(current_user: dict = Depends(get_current_user)):
    logs = list(logs_collection.find({}, {"_id": 0}).sort("timestamp", -1).limit(50))

    geo_data = []
    seen_ips = {}

    for log in logs:
        ip = log["ip"]
        if ip not in seen_ips:
            seen_ips[ip] = get_geo_location(ip)

        geo = seen_ips[ip]
        if geo["lat"] is not None:
            geo_data.append({
                "ip": ip,
                "event": log["event"],
                "severity": log["severity"],
                "lat": geo["lat"],
                "lon": geo["lon"],
                "country": geo["country"],
                "country_code": geo["country_code"],
                "city": geo["city"],
            })

    return geo_data