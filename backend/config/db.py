import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
DB_NAME = os.getenv("DB_NAME")

client = MongoClient(MONGO_URI)
db = client[DB_NAME]

def check_connection():
    try:
        client.admin.command("ping")
        print(f"✅ Connected to MongoDB Atlas — using database: {DB_NAME}")
    except Exception as e:
        print("❌ MongoDB connection failed:", e)