import os
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Query
from fastapi.middleware.cors import CORSMiddleware
from config.db import check_connection
from routes.auth_routes import router as auth_router
from routes.log_routes import router as log_router
from routes.chat_routes import router as chat_router
from routes.intel_routes import router as intel_router
from routes.contact_routes import router as contact_router
from utils.ws_manager import manager
from auth.auth_utils import decode_access_token

app = FastAPI(title="CyberPulse AI Backend")

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL, "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(log_router)
app.include_router(chat_router)
app.include_router(intel_router)
app.include_router(contact_router)


@app.on_event("startup")
def startup_event():
    check_connection()


@app.get("/")
def home():
    return {"message": "CyberPulse AI Backend is running"}


@app.websocket("/ws/logs")
async def websocket_logs(websocket: WebSocket, token: str = Query(None)):
    payload = decode_access_token(token) if token else None
    if not payload:
        await websocket.close(code=1008)
        return

    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
