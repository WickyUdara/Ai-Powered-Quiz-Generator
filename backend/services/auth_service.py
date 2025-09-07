from fastapi import HTTPException
from database import users_collection
from models.user import User
from schemas.user import UserRegisterSchema, UserLoginSchema, LoginResponse, RegisterResponse, UpdateProfilePicSchema
from utils.hash import hash_password, verify_password
from utils.jwt_handler import create_access_token ,create_reset_token,verify_reset_token
from bson import ObjectId
from utils.email_sender import send_reset_email  # <-- Add this import
from utils.email_utils import send_reset_email


async def register_new_user(user_data: UserRegisterSchema) -> RegisterResponse:
    existing_user = await users_collection.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already exists")

    hashed_password = hash_password(user_data.password)
    new_user = User(
        name=user_data.name,
        email=user_data.email,
        password=hashed_password,
    )
    result = await users_collection.insert_one(new_user.model_dump())

    return RegisterResponse(message="User registered successfully", user_id=str(result.inserted_id))

async def login_existing_user(user_data: UserLoginSchema) -> LoginResponse:
    user = await users_collection.find_one({"email": user_data.email})
    if not user or not verify_password(user_data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({"sub": user_data.email})

    return LoginResponse(token=token, user_id=str(user["_id"]), name=user["name"])

async def change_password_user(user_id: str, new_password: str, old_password: str) -> RegisterResponse:
    user = await users_collection.find_one({"_id": ObjectId(user_id)})
    if not user or not verify_password(old_password, user["password"]):
        print("user not found")
        raise HTTPException(status_code=401, detail="Invalid old password")
    hashed_password = hash_password(new_password)
    result = await users_collection.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"password": hashed_password}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=400, detail="Password change failed")
    return RegisterResponse(message="Password changed successfully", user_id=user_id)

async def change_profile_picture(user_id: str, pic_data: UpdateProfilePicSchema) -> dict:
    result = await users_collection.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"profile_pic": pic_data.profile_pic}}
    )
    return result

async def send_password_reset_email(email: str):

    user = await users_collection.find_one({"email": email})
    if not user:
         raise HTTPException(status_code=404, detail="User not found")

    reset_token = create_reset_token({"sub": email}, expires_minutes=3600)  
    print(reset_token)
    # Send reset email
    try:
         send_reset_email(email, reset_token)  # Send the reset email
    except Exception as e:
        raise HTTPException(status_code=500, detail="Error sending reset email")

    return {"message": "Password reset email sent successfully"}

async def reset_user_password(token: str, new_password: str):
    try:
        email = verify_reset_token(token)  # Now returns just the email
        
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    # Fetch the user
    user = await users_collection.find_one({"email": email})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Hash new password
    hashed_password = hash_password(new_password)

    # Update password in the DB
    result = await users_collection.update_one(
        {"email": email},
        {"$set": {"password": hashed_password}}
    )

    if result.modified_count == 0:
        raise HTTPException(status_code=400, detail="Password reset failed")

    return {"message": "Password reset successfully"}
