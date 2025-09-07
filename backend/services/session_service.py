
from fastapi import HTTPException
import uuid
from datetime import datetime
from database import session_collection, quiz_collection
from bson import ObjectId


async def start_session(quiz_id: str, host_user_id: str):
    # Generate session ID
    quiz = await quiz_collection.find_one({"_id": ObjectId(quiz_id)})

    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    
    session_id = str(uuid.uuid4())
    
    # Create session document
    session_data = {
        "session_id": session_id,
        "quiz_id": quiz_id,
        "host_user_id": host_user_id,
        "participants": [],
        "status": "waiting",
        "current_question_index": 0,
        "created_at": datetime.now(),
        "timer_per_question": 30,  
        "ended_early": False,
    }

    await session_collection.insert_one(session_data)
    
    return session_data["session_id"]

async def join_session(session_id: str, nickname: str):
    # Validate session exists
    session = await session_collection.find_one({"session_id": session_id})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    if nickname == "Host":
        raise HTTPException(status_code=400, detail="Nickname cannot be 'Host'")
    
    if nickname in [p["nickname"] for p in session["participants"]]:
        raise HTTPException(status_code=400, detail="Nickname already taken")
