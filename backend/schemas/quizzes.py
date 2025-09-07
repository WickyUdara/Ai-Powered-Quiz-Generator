from pydantic import BaseModel
from typing import List, Optional

class QuizGeneratorSchema(BaseModel):
    upload_data_id: str 
    no_of_questions: int
    difficulty: str
    quiz_type: List[str]

class QuizGeneratorResponseSchema(BaseModel):
    quiz_id: str

class QuizShareResponseSchema(BaseModel):
    share_id: str
    quiz_id: str
    expires_at: Optional[str] = None
    password: Optional[str] = None