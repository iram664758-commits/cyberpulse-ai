from collections import defaultdict
from utils.mitre_mapping import get_mitre_info

HIGH_RISK_SEVERITIES = ["high", "critical"]

def analyze_logs(logs):
    alerts = []

    for log in logs:
        if log["severity"] in HIGH_RISK_SEVERITIES:
            mitre = get_mitre_info(log["event"])
            alerts.append({
                "type": "Severity Alert",
                "message": f"{log['event']} detected from {log['ip']}",
                "severity": log["severity"],
                "ip": log["ip"],
                "source": log["source"],
                "timestamp": log["timestamp"],
                "mitre_id": mitre["technique_id"],
                "mitre_name": mitre["technique_name"],
                "mitre_tactic": mitre["tactic"],
            })

    failed_login_counts = defaultdict(int)
    for log in logs:
        if log["event"] == "Failed Login":
            failed_login_counts[log["ip"]] += 1

    for ip, count in failed_login_counts.items():
        if count >= 3:
            mitre = get_mitre_info("Brute Force Attack")
            alerts.append({
                "type": "Brute Force Pattern",
                "message": f"{count} failed login attempts detected from {ip}",
                "severity": "critical",
                "ip": ip,
                "source": "auth",
                "timestamp": None,
                "mitre_id": mitre["technique_id"],
                "mitre_name": mitre["technique_name"],
                "mitre_tactic": mitre["tactic"],
            })

    return alerts