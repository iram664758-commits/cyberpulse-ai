MITRE_MAP = {
    "Failed Login": {
        "technique_id": "T1110",
        "technique_name": "Brute Force",
        "tactic": "Credential Access",
    },
    "Brute Force Attack": {
        "technique_id": "T1110",
        "technique_name": "Brute Force",
        "tactic": "Credential Access",
    },
    "Successful Login": {
        "technique_id": "T1078",
        "technique_name": "Valid Accounts",
        "tactic": "Initial Access",
    },
    "Port Scan Detected": {
        "technique_id": "T1046",
        "technique_name": "Network Service Discovery",
        "tactic": "Discovery",
    },
    "Malware Signature Detected": {
        "technique_id": "T1204",
        "technique_name": "User Execution",
        "tactic": "Execution",
    },
    "Unauthorized Access Attempt": {
        "technique_id": "T1190",
        "technique_name": "Exploit Public-Facing Application",
        "tactic": "Initial Access",
    },
    "Privilege Escalation Attempt": {
        "technique_id": "T1068",
        "technique_name": "Exploitation for Privilege Escalation",
        "tactic": "Privilege Escalation",
    },
    "Suspicious Outbound Traffic": {
        "technique_id": "T1041",
        "technique_name": "Exfiltration Over C2 Channel",
        "tactic": "Exfiltration",
    },
    "Firewall Rule Triggered": {
        "technique_id": "T1562",
        "technique_name": "Impair Defenses",
        "tactic": "Defense Evasion",
    },
    "Abnormal Traffic Spike": {
        "technique_id": "T1498",
        "technique_name": "Network Denial of Service",
        "tactic": "Impact",
    },
}

def get_mitre_info(event_name: str):
    return MITRE_MAP.get(event_name, {
        "technique_id": "T1001",
        "technique_name": "Unclassified Technique",
        "tactic": "Unknown",
    })