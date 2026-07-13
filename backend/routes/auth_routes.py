from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from config.db import db
from models.user_model import UserSignup, UserLogin
from auth.auth_utils import hash_password, verify_password, create_access_token
from auth.auth_dependency import get_current_user

router = APIRouter(prefix="/api/auth", tags=["Auth"])

users_collection = db["users"]


class ChangePassword(BaseModel):
    current_password: str
    new_password: str


@router.post("/signup")
def signup(user: UserSignup):
    existing_user = users_collection.find_one({"email": user.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed_pw = hash_password(user.password)

    new_user = {
        "name": user.name,
        "email": user.email,
        "password": hashed_pw,
        "role": "user",
    }

    users_collection.insert_one(new_user)

    return {"message": "User registered successfully"}


@router.post("/login")
def login(user: UserLogin):
    existing_user = users_collection.find_one({"email": user.email})
    if not existing_user:
        raise HTTPException(status_code=400, detail="Invalid email or password")

    if not verify_password(user.password, existing_user["password"]):
        raise HTTPException(status_code=400, detail="Invalid email or password")

    token = create_access_token({
        "sub": existing_user["email"],
        "name": existing_user["name"],
        "role": existing_user["role"],
    })

    return {
        "message": "Login successful",
        "access_token": token,
        "token_type": "bearer",
    }


@router.get("/me")
def get_me(current_user: dict = Depends(get_current_user)):
    return {
        "email": current_user["sub"],
        "name": current_user["name"],
        "role": current_user["role"],
    }


@router.patch("/change-password")
def change_password(
    payload: ChangePassword, current_user: dict = Depends(get_current_user)
):
    user = users_collection.find_one({"email": current_user["sub"]})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if not verify_password(payload.current_password, user["password"]):
        raise HTTPException(status_code=400, detail="Current password is incorrect")

    new_hashed = hash_password(payload.new_password)
    users_collection.update_one(
        {"email": current_user["sub"]}, {"$set": {"password": new_hashed}}
    )
    return {"message": "Password updated successfully"}
