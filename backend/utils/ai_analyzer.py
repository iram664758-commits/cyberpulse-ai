import os
import json
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

def analyze_incident(alert: dict) -> dict:
    prompt = f"""
You are a cybersecurity SOC analyst assistant. Analyze this security alert and respond ONLY in valid JSON with exactly these keys: "summary", "risk_explanation", "remediation_steps" (an array of 3 short strings).

Alert details:
- Type: {alert.get('type')}
- Event: {alert.get('message')}
- Severity: {alert.get('severity')}
- Source IP: {alert.get('ip')}
- MITRE Technique: {alert.get('mitre_id')} - {alert.get('mitre_name')}
- MITRE Tactic: {alert.get('mitre_tactic')}

Respond with ONLY the JSON object, no markdown formatting, no extra text.
"""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.4,
    )

    content = response.choices[0].message.content.strip()

    if content.startswith("```"):
        content = content.strip("`")
        if content.startswith("json"):
            content = content[4:].strip()

    try:
        parsed = json.loads(content)
        return parsed
    except json.JSONDecodeError:
        return {
            "summary": "AI analysis unavailable — could not parse response.",
            "risk_explanation": content,
            "remediation_steps": []
        }