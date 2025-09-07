

from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
from typing import Dict
from database import quiz_collection, session_collection
from services.session_service import start_session, join_session
from utils.auth_middleware import get_current_user
from bson import ObjectId
from schemas.session import SessionJoinedUserSchema

from services.websocket_manager import manager
import json
from datetime import datetime

router = APIRouter(prefix="/sessions", tags=["sessions"])


@router.post("/start/{quiz_id}", response_model=Dict)
async def start_quiz_session(
    quiz_id: str,
    user: dict = Depends(get_current_user)
):
    session = await start_session(quiz_id ,str(user["_id"]))
    return {"session": session}


@router.post("/join", response_model=dict)
async def join_quiz_session(
    userdata: SessionJoinedUserSchema
):
    session_id = userdata.session_id
    nickname = userdata.nickname
    await join_session(session_id, nickname)

    return {"joined": True, "nickname": nickname}

@router.get("/{session_id}", response_model=dict)
async def get_session(session_id: str):
    session = await session_collection.find_one({"session_id": session_id})
    
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    quiz = await quiz_collection.find_one({"_id": ObjectId(session["quiz_id"])})
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found for this session")
    quiz["_id"] = str(quiz["_id"])
    session["_id"] = str(session["_id"])
    session["quiz"] = quiz
    
    return session

@router.get("/", response_model=list)
async def get_all_sessions(
    current_user: dict = Depends(get_current_user)
):  
    
    user_id = str(current_user["_id"])
    sessions = await session_collection.find({"host_user_id": user_id}).sort("created_at", -1).to_list(length=100)
    
    if not sessions:
        raise HTTPException(status_code=400, detail="No sessions found for this user")
    for session in sessions:
        session["_id"] = str(session["_id"])
    return sessions

@router.websocket("/ws/{session_id}/{user_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    session_id: str,
    user_id: str,
    nickname: str = "Host"  # Default to "Host" for host user
):
    await manager.connect(session_id, user_id, websocket)
    try:
        # Send participant list to the host when a new user joins
        # When host connects, send current active participants
        if nickname == "Host":
            session = await session_collection.find_one({"session_id": session_id})
            active_participants = []
    
            for p in session.get("participants", []):
                if p.get("active", True):
                    # Create a new dict with serializable values
                    participant = {
                        "user_id": p["user_id"],
                        "nickname": p["nickname"]
                        # Add other fields you need
                    }
                    # Convert datetime fields to strings if they exist
                    if "joined_at" in p:
                        participant["joined_at"] = p["joined_at"].isoformat()
                    if "completed_at" in p:
                        participant["completed_at"] = p["completed_at"].isoformat()
                    
                    active_participants.append(participant)
            
            await manager.send_personal_message(
                json.dumps({
                    "type": "participants_update",
                    "participants": active_participants
                }),
                session_id,
                user_id
            )

        if nickname != "Host":
            # Check if participant already exists
            session = await session_collection.find_one({"session_id": session_id})
            existing_participant = next(
                (p for p in session.get("participants", []) 
                 if p.get("user_id") == user_id),
                None
            )

            if not existing_participant:                             
                # Add participant with user_id
                await session_collection.update_one(
                    {"session_id": session_id},
                    {"$addToSet": {"participants": {
                        "user_id": user_id,
                        "nickname": nickname,
                        "score": 0,
                        "joined_at": datetime.now(),
                        "active": True
                    }}}
                )
            else:
                await session_collection.update_one(
                    {"session_id": session_id, "participants.user_id": user_id},
                    {"$set": {"participants.$.active": True}}
                )
            
            await manager.broadcast_to_session(
                    json.dumps({
                        "type": "user_joined",
                        "user_id": user_id,
                        "nickname": nickname
                    }),
                    session_id
                )


        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            
            if message["type"] == "start_quiz":
                # Host is starting the quiz
                await manager.broadcast_to_session(
                    json.dumps({
                        "type": "quiz_started",
                        "message": "Quiz has started!",
                        "question_index": 0
                    }),
                    session_id
                )
                
                # Get session and quiz data
                session = await session_collection.find_one({"session_id": session_id})
                quiz = await quiz_collection.find_one({"_id": ObjectId(session["quiz_id"])})
                
                # Send first question
                first_question = quiz["quiz"][0]
                await manager.broadcast_to_session(
                    json.dumps({
                        "type": "question",
                        "question": first_question,
                        "question_index": 0,
                        "timer": session.get("timer_per_question", 30)
                    }),
                    session_id
                )
                
                # Update session status
                await session_collection.update_one(
                    {"session_id": session_id},
                    {"$set": {"status": "in_progress", "current_question_index": 0}}
                )
            
            elif message["type"] == "answer":
                session = await session_collection.find_one({"session_id": session_id})
                quiz = await quiz_collection.find_one({"_id": ObjectId(session["quiz_id"])})
                current_question = quiz["quiz"][session["current_question_index"]]
                
                # Initialize response
                response = {
                    "type": "answer_result",
                    "questionIndex": session["current_question_index"],
                    "timestamp": datetime.now().isoformat(),
                    "points": 0
                }

                # Handle different answer states
                if message["answer"] is None:
                    response.update({
                        "status": "unanswered",
                        "explanation": current_question.get("explanation", "")
                    })
                else:
                    # Check answer correctness
                    is_correct = False
                    if current_question["type"] in ["MCQ", "FillBlanks"]:
                        is_correct = int(message["answer"]) == current_question["answer"]
                    elif current_question["type"] == "True/False":
                        is_correct = bool(message["answer"]) == bool(current_question["answer"])
                    
                    points = 1 if is_correct else 0
                    response.update({
                        "status": "correct" if is_correct else "incorrect",
                        "explanation": current_question.get("explanation", ""),
                        "points": points
                    })
                    
                    # Update leaderboard for actual answers
                    if message["answer"] is not None:
                        manager.update_leaderboard(session_id, nickname, points)

                # Send response to player - THIS WAS MISSING
                await manager.send_personal_message(
                    json.dumps(response),
                    session_id,
                    user_id
                )

                # Broadcast updated leaderboard to all
                leaderboard = manager.get_leaderboard(session_id)
                await manager.broadcast_to_session(
                    json.dumps({
                        "type": "leaderboard",
                        "leaderboard": leaderboard,
                        "questionIndex": session["current_question_index"]
                    }),
                    session_id
                )

            elif message["type"] == "set_timer":
                # Update the timer setting in the session
                await session_collection.update_one(
                    {"session_id": session_id},
                    {"$set": {"timer_per_question": message["duration"]}}
                )
                
                # Confirm to host that timer was updated
                await manager.send_personal_message(
                    json.dumps({
                        "type": "timer_updated",
                        "duration": message["duration"]
                    }),
                    session_id,
                    user_id
                )
                                    
            elif message["type"] == "next_question":
                # Host is moving to next question
                session = await session_collection.find_one({"session_id": session_id})
                quiz = await quiz_collection.find_one({"_id": ObjectId(session["quiz_id"])})
                
                next_index = session["current_question_index"] + 1
                
                if next_index < len(quiz["quiz"]):
                    # Send leaderboard before next question
                    leaderboard = manager.get_leaderboard(session_id)
                    await manager.broadcast_to_session(
                        json.dumps({
                            "type": "leaderboard",
                            "leaderboard": leaderboard,
                            "currentQuestion": session["current_question_index"]
                        }),
                        session_id
                    )
                    
                    
                    
                    # Send next question
                    next_question = quiz["quiz"][next_index]
                    await manager.broadcast_to_session(
                        json.dumps({
                            "type": "question",
                            "question": next_question,
                            "question_index": next_index,
                            "timer": session.get("timer_per_question", 30)
                        }),
                        session_id
                    )
                    
                    # Update session
                    await session_collection.update_one(
                        {"session_id": session_id},
                        {"$set": {"current_question_index": next_index}}
                    )
                else:
                    # Quiz is over - update existing participants instead of adding new ones
                    leaderboard = manager.get_leaderboard(session_id)
                    for participant in leaderboard:
                        await session_collection.update_one(
                            {"session_id": session_id, "participants.nickname": participant["nickname"]},
                            {"$set": {
                                "participants.$.score": participant["score"],
                                "participants.$.completed_at": datetime.now()
                            }}
                        )
                    
                    await manager.broadcast_to_session(
                        json.dumps({
                            "type": "quiz_completed",
                            "leaderboard": leaderboard,
                            "final": True
                        }),
                        session_id
                    )
                    
                    await session_collection.update_one(
                        {"session_id": session_id},
                        {"$set": {"status": "completed"}}
                    )
            
            elif message["type"] == "end_quiz":
                # Quiz is being ended early - update existing participants
                leaderboard = manager.get_leaderboard(session_id)
                for participant in leaderboard:
                    await session_collection.update_one(
                        {"session_id": session_id, "participants.nickname": participant["nickname"]},
                        {"$set": {
                            "participants.$.score": participant["score"],
                            "participants.$.completed_at": datetime.now()
                        }}
                    )
                
                await manager.broadcast_to_session(
                    json.dumps({
                        "type": "quiz_completed",
                        "leaderboard": leaderboard,
                        "final": True,
                        "ended_early": True
                    }),
                    session_id
                )
                
                await session_collection.update_one(
                    {"session_id": session_id},
                    {"$set": {"status": "completed", "ended_early": True}}
                )
    
    except WebSocketDisconnect:
        if nickname != "Host":
            # Mark player as inactive
            await session_collection.update_one(
                {"session_id": session_id, "participants.user_id": user_id},
                {"$set": {"participants.$.active": False}}
            )
            
            # Notify host
            await manager.broadcast_to_session(
                json.dumps({
                    "type": "user_left",
                    "user_id": user_id,
                    "nickname": nickname
                }),
                session_id,
                exclude=[user_id]
            )
        
        manager.disconnect(session_id, user_id)