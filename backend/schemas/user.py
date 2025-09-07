from pydantic import BaseModel, EmailStr

class UserRegisterSchema(BaseModel):
    email: EmailStr
    name: str
    password: str

class UserLoginSchema(BaseModel):
    email: EmailStr
    password: str

class RegisterResponse(BaseModel):
    message: str
    user_id: str

class LoginResponse(BaseModel):
    token: str
    user_id: str
    name: str

class TokenResponse(BaseModel):
    message: str
    success: bool

class UserResponse(BaseModel):
    user_id: str
    email: EmailStr
    name: str
    profile_pic: str = None

class ChangePasswordSchema(BaseModel):
    new_password: str
    old_password: str

class ForgotPasswordRequest(BaseModel):
    email: str

class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str

class UpdateProfilePicSchema(BaseModel):
    profile_pic: str  