from fastapi import APIRouter, Depends, HTTPException, Body
from schemas.user import UserRegisterSchema, UserLoginSchema, TokenResponse, UserResponse, RegisterResponse, LoginResponse, ChangePasswordSchema, ForgotPasswordRequest, ResetPasswordRequest, UpdateProfilePicSchema
from services.auth_service import register_new_user, login_existing_user, change_password_user, send_password_reset_email, reset_user_password, change_profile_picture
from utils.auth_middleware import get_current_user

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/register", response_model=RegisterResponse)
async def register_user(user_data: UserRegisterSchema):
    return await register_new_user(user_data)


@router.post("/login", response_model=LoginResponse)
async def login_user(user_data: UserLoginSchema):
    return await login_existing_user(user_data)


@router.get("/validate", response_model=TokenResponse)
async def validate_user(_: dict = Depends(get_current_user)):
    return {"message": "User is valid", "success": True}


@router.get("/profile", response_model=UserResponse)
async def get_profile(current_user: dict = Depends(get_current_user)):
    return {
        "user_id": str(current_user["_id"]),
        "email": current_user["email"],
        "name": current_user["name"],
        "profile_pic": current_user.get("profile_pic", None)
    }


@router.post("/change-password", response_model=TokenResponse)
async def change_password(
    password_data: ChangePasswordSchema,
    current_user: dict = Depends(get_current_user)
):
    # Logic to change the password in the database
    # This is a placeholder implementation
    new_password = password_data.new_password
    old_password = password_data.old_password
    if not new_password:
        return {"message": "New password is required", "success": False}

    # Assuming we have a function to update the password in the database
    change_password_result = await change_password_user(
        user_id=str(current_user["_id"]),
        new_password=new_password,
        old_password=old_password
    )
    if not change_password_result:
        raise HTTPException(status_code=400, detail="Password change failed")

    return {"message": "Password changed successfully", "success": True}


@router.post("/change-profile-pic", response_model=TokenResponse)
async def change_profile_pic(
    pic_data: UpdateProfilePicSchema,
    current_user: dict = Depends(get_current_user)
):
    # Update the profile picture in the database
    result = await change_profile_picture(str(current_user["_id"]), pic_data)

    if result.modified_count == 0:
        raise HTTPException(
            status_code=400, detail="Profile picture update failed")

    return {"message": "Profile picture updated successfully", "success": True}


@router.post("/forgot-password")
async def forgot_password(data: ForgotPasswordRequest):
    try:
        await send_password_reset_email(data.email)
        return {"message": "Password reset email sent"}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/reset-password")
async def reset_password(data: ResetPasswordRequest):
    try:
        success = await reset_user_password(data.token, data.new_password)
        if success:
            return {"message": "Password reset successful"}
        else:
            raise HTTPException(
                status_code=400, detail="Password reset failed")
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
