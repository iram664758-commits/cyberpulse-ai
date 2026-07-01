from collections import defaultdict

HIGH_RISK_SEVERITIES = ["high", "critical"]

def analyze_logs(logs):
    """
    Takes a list of log dicts and returns a list of alert dicts.
    Rules:
    1. Any single log with severity high/critical is flagged as an alert.
    2. Any IP with 3+ 'Failed Login' events is flagged as a brute-force alert.
    """
    alerts = []

    # Rule 1: flag high/critical severity logs directly
    for log in logs:
        if log["severity"] in HIGH_RISK_SEVERITIES:
            alerts.append({
                "type": "Severity Alert",
                "message": f"{log['event']} detected from {log['ip']}",
                "severity": log["severity"],
                "ip": log["ip"],
                "source": log["source"],
                "timestamp": log["timestamp"],
            })

    # Rule 2: brute-force detection (same IP, 3+ failed logins)
    failed_login_counts = defaultdict(int)
    for log in logs:
        if log["event"] == "Failed Login":
            failed_login_counts[log["ip"]] += 1

    for ip, count in failed_login_counts.items():
        if count >= 3:
            alerts.append({
                "type": "Brute Force Pattern",
                "message": f"{count} failed login attempts detected from {ip}",
                "severity": "critical",
                "ip": ip,
                "source": "auth",
                "timestamp": None,
            })

    return alerts