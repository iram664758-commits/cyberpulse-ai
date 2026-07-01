from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config.db import check_connection

app = FastAPI(title="CyberPulse AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    check_connection()

@app.get("/")
def home():
    return {"message": "CyberPulse AI Backend is running"}