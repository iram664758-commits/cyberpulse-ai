from fastapi import APIRouter, Depends
from config.db import db
from utils.chat_assistant import ask_soc_assistant
from utils.detection_engine import analyze_logs
from auth.auth_dependency import get_current_user

router = APIRouter(prefix="/api/chat", tags=["Chat"])

logs_collection = db["logs"]

@router.post("/ask")
def ask_assistant(payload: dict, current_user: dict = Depends(get_current_user)):
    question = payload.get("question", "")
    logs = list(logs_collection.find({}, {"_id": 0}).sort("timestamp", -1).limit(200))
    alerts = analyze_logs(logs)

    answer = ask_soc_assistant(question, logs, alerts)
    return {"answer": answer}