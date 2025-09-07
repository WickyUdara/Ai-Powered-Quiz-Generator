from pydantic import BaseModel


class SessionJoinedUserSchema(BaseModel):
    session_id: str
    nickname: str