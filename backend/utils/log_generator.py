import random
from datetime import datetime, timedelta

EVENT_TYPES = [
    ("Failed Login", "medium", "auth"),
    ("Successful Login", "low", "auth"),
    ("Brute Force Attack", "critical", "auth"),
    ("Port Scan Detected", "high", "network"),
    ("Malware Signature Detected", "critical", "endpoint"),
    ("Unauthorized Access Attempt", "high", "firewall"),
    ("Privilege Escalation Attempt", "critical", "system"),
    ("Suspicious Outbound Traffic", "medium", "network"),
    ("Firewall Rule Triggered", "low", "firewall"),
    ("Abnormal Traffic Spike", "medium", "network"),
]

def random_ip():
    return f"{random.randint(1,223)}.{random.randint(0,255)}.{random.randint(0,255)}.{random.randint(1,254)}"

def generate_fake_logs(count: int = 20):
    logs = []
    now = datetime.utcnow()

    for _ in range(count):
        event, severity, source = random.choice(EVENT_TYPES)
        minutes_ago = random.randint(0, 1440)  # within the last 24 hours

        log = {
            "ip": random_ip(),
            "event": event,
            "severity": severity,
            "source": source,
            "timestamp": now - timedelta(minutes=minutes_ago)
        }
        logs.append(log)

    return logs