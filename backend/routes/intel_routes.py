from fastapi import APIRouter, Depends
from utils.threat_intel import fetch_recent_cves
from auth.auth_dependency import get_current_user

router = APIRouter(prefix="/api/intel", tags=["Threat Intelligence"])


@router.get("/cves")
def get_recent_cves(current_user: dict = Depends(get_current_user)):
    cves = fetch_recent_cves()
    return cves