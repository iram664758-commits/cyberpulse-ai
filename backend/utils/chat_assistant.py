import os
import json
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

def ask_soc_assistant(question: str, logs: list, alerts: list) -> str:
    """
    Answers a SOC analyst's question using recent log/alert data as context.
    """
    # Keep context compact — summarize rather than dumping everything
    log_summary = f"{len(logs)} total logs. Severity breakdown: " + ", ".join(
        f"{sev}: {sum(1 for l in logs if l['severity'] == sev)}"
        for sev in ["low", "medium", "high", "critical"]
    )

    alert_lines = "\n".join(
        f"- {a['message']} ({a['severity']}) — MITRE {a.get('mitre_id', 'N/A')}: {a.get('mitre_name', '')}"
        for a in alerts[:15]
    )

    prompt = f"""
You are a helpful SOC (Security Operations Center) assistant embedded in a cybersecurity dashboard called CyberPulse AI.
Answer the analyst's question using the context below. Be concise, professional, and specific.
If the question can't be answered from the context, say so honestly rather than making things up.

Context:
{log_summary}

Recent alerts:
{alert_lines if alert_lines else "No active alerts."}

Analyst question: {question}

Answer in 2-4 sentences, plain text, no markdown formatting.
"""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.5,
    )

    return response.choices[0].message.content.strip()