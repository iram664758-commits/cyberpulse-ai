from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config.db import check_connection
from routes.auth_routes import router as auth_router
from routes.log_routes import router as log_router
from routes.chat_routes import router as chat_router

app = FastAPI(title="CyberPulse AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(log_router)
app.include_router(chat_router)

@app.on_event("startup")
def startup_event():
    check_connection()

@app.get("/")
def home():
    return {"message": "CyberPulse AI Backend is running"}