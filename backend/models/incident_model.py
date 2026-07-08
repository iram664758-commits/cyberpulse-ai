from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class Incident(BaseModel):
    alert_type: str
    message: str
    severity: str
    ip: str
    mitre_id: Optional[str] = None
    mitre_name: Optional[str] = None
    status: str = "Open"  # Open, Investigating, Resolved
    auto_blocked: bool = False
    created_at: Optional[datetime] = None