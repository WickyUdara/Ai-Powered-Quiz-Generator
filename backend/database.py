from motor.motor_asyncio import AsyncIOMotorClient
from config import MONGO_URI, DB_NAME

client = AsyncIOMotorClient(MONGO_URI)
database = client[DB_NAME]
users_collection = database.get_collection("users")
upload_collection = database.get_collection("uploads")
quiz_collection = database.get_collection("quizzes")
shared_quiz_collection = database.get_collection("shared_quizzes")
session_collection = database.get_collection("sessions")