from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class SecurityLog(BaseModel):
    ip: str
    event: str
    severity: str  # low, medium, high, critical
    source: str     # e.g. "auth", "firewall", "network"
    timestamp: Optional[datetime] = None