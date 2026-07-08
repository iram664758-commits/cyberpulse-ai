from datetime import datetime

AUTO_BLOCK_SEVERITIES = ["critical"]

def process_alerts_for_response(alerts: list, db):
    """
    For each critical alert, auto-block the IP (if not already blocked)
    and create an incident ticket (if one doesn't already exist for this
    exact alert message + ip combination).
    """
    blocked_ips_collection = db["blocked_ips"]
    incidents_collection = db["incidents"]

    actions_taken = []

    for alert in alerts:
        ip = alert.get("ip")
        severity = alert.get("severity")
        message = alert.get("message")

        # Auto-block critical severity IPs
        auto_blocked = False
        if severity in AUTO_BLOCK_SEVERITIES:
            already_blocked = blocked_ips_collection.find_one({"ip": ip})
            if not already_blocked:
                blocked_ips_collection.insert_one({
                    "ip": ip,
                    "reason": message,
                    "blocked_at": datetime.utcnow(),
                })
                actions_taken.append(f"Blocked IP {ip}")
            auto_blocked = True

        # Create incident ticket if one doesn't already exist for this alert
        existing_incident = incidents_collection.find_one({
            "message": message,
            "ip": ip,
        })
        if not existing_incident:
            incidents_collection.insert_one({
                "alert_type": alert.get("type"),
                "message": message,
                "severity": severity,
                "ip": ip,
                "mitre_id": alert.get("mitre_id"),
                "mitre_name": alert.get("mitre_name"),
                "status": "Open",
                "auto_blocked": auto_blocked,
                "created_at": datetime.utcnow(),
            })
            actions_taken.append(f"Created incident ticket for {message}")

    return actions_taken