from fastapi import APIRouter, Depends
from config.db import db
from utils.log_generator import generate_fake_logs
from utils.detection_engine import analyze_logs
from utils.ai_analyzer import analyze_incident
from utils.geo_lookup import get_geo_location
from utils.response_engine import process_alerts_for_response
from utils.ws_manager import manager
from auth.auth_dependency import get_current_user

router = APIRouter(prefix="/api/logs", tags=["Logs"])

logs_collection = db["logs"]


@router.post("/generate")
async def generate_logs(count: int = 20, current_user: dict = Depends(get_current_user)):
    new_logs = generate_fake_logs(count)
    logs_collection.insert_many(new_logs)
    await manager.broadcast({"type": "new_logs", "count": count})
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


@router.post("/respond")
def run_autonomous_response(current_user: dict = Depends(get_current_user)):
    logs = list(logs_collection.find({}, {"_id": 0}).sort("timestamp", -1).limit(200))
    alerts = analyze_logs(logs)
    actions = process_alerts_for_response(alerts, db)
    return {"actions_taken": actions, "count": len(actions)}


@router.get("/incidents")
def get_incidents(current_user: dict = Depends(get_current_user)):
    incidents_collection = db["incidents"]
    incidents = list(
        incidents_collection.find({}, {"_id": 0}).sort("created_at", -1).limit(100)
    )
    return incidents


@router.get("/blocked-ips")
def get_blocked_ips(current_user: dict = Depends(get_current_user)):
    blocked_ips_collection = db["blocked_ips"]
    blocked = list(
        blocked_ips_collection.find({}, {"_id": 0}).sort("blocked_at", -1).limit(100)
    )
    return blocked


@router.patch("/incidents/{incident_ip}/status")
def update_incident_status(
    incident_ip: str, payload: dict, current_user: dict = Depends(get_current_user)
):
    incidents_collection = db["incidents"]
    new_status = payload.get("status", "Open")
    incidents_collection.update_many(
        {"ip": incident_ip}, {"$set": {"status": new_status}}
    )
    return {"message": f"Updated incidents for {incident_ip} to {new_status}"}