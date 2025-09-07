# models/session_model.py

from pydantic import BaseModel
from typing import List, Optional
from uuid import UUID
from datetime import datetime

class SessionCreate(BaseModel):
    quiz_id: str
    host_user_id: str
    timer_per_question: int = 30  # Default 30 seconds per question

class Session(SessionCreate):
    session_id: UUID
    participants: List[dict] = []  # [{"nickname": "Alice", "score": 0}]
    status: str = "waiting"
    current_question_index: int = 0
    created_at: datetime