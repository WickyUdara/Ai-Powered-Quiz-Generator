from pydantic import BaseModel, RootModel
from typing import List, Union, Optional
from datetime import datetime

class MCQ(BaseModel):
    question_id: int
    question: str
    options: List[str]
    answer: int
    explanation: str
    difficulty: str
    type: str = "MCQ"

class TrueFalseQuestion(BaseModel):
    question_id: int
    question: str
    answer: bool
    explanation: str
    difficulty: str
    type: str = "True/False"

class FillBlanksQuestion(BaseModel):
    question_id: int
    question: str
    options: List[str]
    answer: int
    explanation: str
    difficulty: str
    type: str = "FillBlanks"

class Quiz(BaseModel):
    user_id: str
    quiz: List[Union[MCQ, TrueFalseQuestion, FillBlanksQuestion]]

class ShareQuiz(BaseModel):
    quiz_id: str
    expires_at: Optional[datetime] = None
    password: Optional[str] = None