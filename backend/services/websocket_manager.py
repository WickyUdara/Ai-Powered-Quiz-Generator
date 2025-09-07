import json
from typing import Dict, List
from fastapi import WebSocket

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, Dict[str, WebSocket]] = {}
        self.leaderboards: Dict[str, List[Dict]] = {}

    async def connect(self, session_id: str, user_id: str, websocket: WebSocket):
        await websocket.accept()
        if session_id not in self.active_connections:
            self.active_connections[session_id] = {}
        self.active_connections[session_id][user_id] = websocket

    def disconnect(self, session_id: str, user_id: str):
        if session_id in self.active_connections and user_id in self.active_connections[session_id]:
            del self.active_connections[session_id][user_id]

    async def send_personal_message(self, message: str, session_id: str, user_id: str):
        if session_id in self.active_connections and user_id in self.active_connections[session_id]:
            await self.active_connections[session_id][user_id].send_text(message)

    async def broadcast_to_session(self, message: str, session_id: str, exclude: List[str] = None):
        if session_id in self.active_connections:
            for user_id, websocket in self.active_connections[session_id].items():
                if exclude and user_id in exclude:
                    continue
                await websocket.send_text(message)

    def update_leaderboard(self, session_id: str, nickname: str, score_to_add: int):
        if session_id not in self.leaderboards:
            self.leaderboards[session_id] = []
        
        existing = next((p for p in self.leaderboards[session_id] if p["nickname"] == nickname), None)
        if existing:
            existing["score"] += score_to_add  # Add to existing score instead of replacing
        else:
            self.leaderboards[session_id].append({"nickname": nickname, "score": score_to_add})
        
        # Sort by score descending
        self.leaderboards[session_id].sort(key=lambda x: x["score"], reverse=True)

    def get_leaderboard(self, session_id: str):
        return self.leaderboards.get(session_id, [])

manager = ConnectionManager()