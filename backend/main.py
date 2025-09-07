from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv

from routes.auth import router as auth_router
from routes.upload import router as upload_router
from routes.quizzes import router as quiz_router
from routes.session import router as session_router


load_dotenv()
FRONTEND_URL = os.getenv("FRONTEND_URL")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allow all methods
    allow_headers=["*"],  # Allow all headers
    expose_headers=["*"]  # Expose all headers
)

app.include_router(auth_router)
app.include_router(upload_router)
app.include_router(quiz_router)
app.include_router(session_router)

@app.get("/")
def read_root():
    return {"message": "Hello, FastAPI!"}

# @app.get("/debug/sqlite")
# def get_sqlite_version():
#     return {
#         "sqlite_version": sqlite3.sqlite_version,
#         "module_path": sqlite3.__file__,
#     }

# @app.get("/debug/chroma-sqlite")
# def debug_chroma_sqlite():
#     try:
#         # Try loading _sqlite3 directly
#         sqlite3_spec = importlib.util.find_spec("_sqlite3")
#         sqlite3_path = sqlite3_spec.origin if sqlite3_spec else "Not found"

#         # Try loading chromadb
#         chromadb_spec = importlib.util.find_spec("chromadb")
#         if chromadb_spec:
#             import chromadb
#             return {
#                 "chromadb_version": chromadb.__version__,
#                 "_sqlite3_location": sqlite3_path,
#             }
#         else:
#             return {
#                 "error": "chromadb not found",
#                 "_sqlite3_location": sqlite3_path
#             }

#     except Exception as e:
#         return {"error": str(e)}