from pydantic import BaseModel
from typing import Optional

class FileUploadSchema(BaseModel):
    file: bytes  
    filename: str  
    user_id: str #

class TextProcessSchema(BaseModel):
    file: str  
    filename: str  
    user_id: str #

class FileUploadResponseSchema(BaseModel):
    message: str
    upload_data_id: str

class youtubeLinkSchema(BaseModel):
    youtube_link: str

class webLinkSchema(BaseModel):
    web_link: str

class TextUploadSchema(BaseModel):
    text: str
    