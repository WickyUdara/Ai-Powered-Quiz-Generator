from pydantic import BaseModel
from typing import List
from datetime import datetime

class UploadData(BaseModel):
    user_id: str  
    quiz_ids: List[str] = []  
    content: List[str] 
    filename: str
    topic: str  
    created_at: datetime = datetime.now() 