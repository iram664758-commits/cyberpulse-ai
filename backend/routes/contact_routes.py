from fastapi import APIRouter, Depends
from pydantic import BaseModel
from datetime import datetime
from config.db import db
from auth.auth_dependency import get_current_user

router = APIRouter(prefix="/api/support", tags=["Support"])

messages_collection = db["support_messages"]


class ContactMessage(BaseModel):
    name: str
    email: str
    message: str


@router.post("/contact")
def submit_contact_message(
    payload: ContactMessage, current_user: dict = Depends(get_current_user)
):
    doc = {
        "name": payload.name,
        "email": payload.email,
        "message": payload.message,
        "submitted_by": current_user["sub"],
        "created_at": datetime.utcnow(),
        "status": "New",
    }
    messages_collection.insert_one(doc)
    return {"message": "Your message has been submitted successfully."}


@router.get("/messages")
def get_contact_messages(current_user: dict = Depends(get_current_user)):
    messages = list(
        messages_collection.find({}, {"_id": 0}).sort("created_at", -1).limit(100)
    )
    return messages
