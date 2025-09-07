from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import StreamingResponse, JSONResponse
from models.quiz import Quiz, ShareQuiz
from database import quiz_collection, upload_collection, shared_quiz_collection
from schemas.quizzes import QuizGeneratorSchema, QuizGeneratorResponseSchema, QuizShareResponseSchema
from bson import ObjectId
from utils.auth_middleware import get_current_user
from services.quiz_processing import generate_and_process_quiz
from services.quiz_export import generate_pdf,    generate_docx,    generate_csv,    generate_json,    generate_moodle_xml

from typing import List, Dict
import datetime

router = APIRouter(prefix="/quiz", tags=["Quizzes"])


@router.post("/generate_quiz", response_model=QuizGeneratorResponseSchema)
async def generate_quiz(
    quiz_data: QuizGeneratorSchema,
    current_user: dict = Depends(get_current_user)
):
    try:
        user_id = str(current_user["_id"])

        questions = await generate_and_process_quiz(quiz_data.upload_data_id, quiz_data.no_of_questions, quiz_data.difficulty, quiz_data.quiz_type)

        quiz = Quiz(
            user_id=user_id,
            quiz=questions
        )

        result = await quiz_collection.insert_one(quiz.model_dump())

        await upload_collection.update_one(
            {"_id": ObjectId(quiz_data.upload_data_id)},
            {"$push": {"quiz_ids": str(result.inserted_id)}}
        )

        return {"quiz_id": str(result.inserted_id)}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/get_quizzes")
async def get_user_quizzes(current_user: dict = Depends(get_current_user)):
    try:
        # Fetch all uploads for the current user
        uploads = await upload_collection.find(
            {"user_id": str(current_user["_id"])},
            {"_id": 1, "quiz_ids": 1, "filename": 1, "topic": 1, "created_at": 1}
        ).sort("created_at", -1).to_list(length=100)

        # Format the response
        formatted_uploads = [
            {
                "upload_id": str(upload["_id"]),
                "quiz_ids": upload["quiz_ids"],
                "filename": upload["filename"],
                "topic": upload["topic"]
            }
            for upload in uploads
        ]

        return formatted_uploads

    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"An error occurred: {str(e)}")


@router.get("/get_quiz/{quiz_id}")
async def get_quiz(quiz_id: str, current_user: dict = Depends(get_current_user)):
    quiz = await quiz_collection.find_one({"_id": ObjectId(quiz_id)})

    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    if quiz["user_id"] != str(current_user["_id"]):
        raise HTTPException(
            status_code=403, detail="You do not have permission to access this quiz")

    return quiz["quiz"]


@router.post("/share_quiz", response_model=QuizShareResponseSchema)
async def share_quiz(
    share_quiz_data: ShareQuiz,
    current_user: dict = Depends(get_current_user)
):
    quiz = await quiz_collection.find_one({"_id": ObjectId(share_quiz_data.quiz_id)})

    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")

    if quiz["user_id"] != str(current_user["_id"]):
        raise HTTPException(
            status_code=403, detail="You do not have permission to share this quiz")

    expires_at = None
    if share_quiz_data.expires_at != None:
        expires_at = str(share_quiz_data.expires_at)

    # Add the user to the shared list
    result = await shared_quiz_collection.insert_one({"quiz_id": share_quiz_data.quiz_id, "expires_at": expires_at, "password": share_quiz_data.password})

    share_id = str(result.inserted_id)

    return {
        "share_id": share_id,
        "quiz_id": share_quiz_data.quiz_id,
        "expires_at": str(share_quiz_data.expires_at),
        "password": share_quiz_data.password
    }


@router.get("/get_shared_quiz/{share_id}")
async def get_shared_quiz(share_id: str, _: dict = Depends(get_current_user)):

    shared_quiz = await shared_quiz_collection.find_one({"_id": ObjectId(share_id)})
    if not shared_quiz:
        raise HTTPException(status_code=404, detail="Shared quiz not found")

    if shared_quiz["expires_at"] != None:
        if shared_quiz["expires_at"] < str(datetime.datetime.now()):
            raise HTTPException(
                status_code=403, detail="This quiz has expired. Please contact the owner for a new link.")

    quiz = await quiz_collection.find_one({"_id": ObjectId(shared_quiz["quiz_id"])})

    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")

    return {
        "expires_at": shared_quiz["expires_at"],
        "password": shared_quiz["password"],
        "quiz": quiz["quiz"]
    }


@router.put("/update_quiz/{quiz_id}")
async def update_quiz(
    quiz_id: str,
    # Assuming the updated quiz data is a list of questions
    updated_quiz_data: List[Dict],
    current_user: dict = Depends(get_current_user)
):
    try:
        # Step 1: Find the quiz by its ID
        quiz = await quiz_collection.find_one({"_id": ObjectId(quiz_id)})

        if not quiz:
            raise HTTPException(status_code=404, detail="Quiz not found")

        # Step 2: Check if the current user owns the quiz
        if quiz["user_id"] != str(current_user["_id"]):
            raise HTTPException(
                status_code=403, detail="You do not have permission to update this quiz"
            )

        # Step 3: Update the quiz data in the database
        result = await quiz_collection.update_one(
            {"_id": ObjectId(quiz_id)}, {"$set": {"quiz": updated_quiz_data}}
        )

        # Step 4: Check if the update was successful
        if result.modified_count == 0:
            raise HTTPException(
                status_code=400, detail="Failed to update quiz")

        # Step 5: Return success response
        return {"message": "Quiz updated successfully", "quiz_id": quiz_id}

    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"An error occurred: {str(e)}")


@router.post("/export/{quiz_id}/{file_type}")
async def export_quiz(quiz_id: str, file_type: str, _: dict = Depends(get_current_user)):
    # Fetch quiz data
    quiz = await quiz_collection.find_one({"_id": ObjectId(quiz_id)})

    # Handle different file types
    if file_type == "pdf":
        pdf_buffer = generate_pdf(quiz)
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": "attachment; filename=quiz.pdf"},
        )

    elif file_type == "docx":
        docx_buffer = generate_docx(quiz)
        return StreamingResponse(
            docx_buffer,
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            headers={"Content-Disposition": "attachment; filename=quiz.docx"},
        )

    elif file_type == "csv":
        csv_buffer = generate_csv(quiz)
        return StreamingResponse(
            csv_buffer,
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=quiz.csv"},
        )

    elif file_type == "json":
        json_data = generate_json(quiz)
        return JSONResponse(content=json_data)

    elif file_type == "moodle_xml":
        xml_buffer = generate_moodle_xml(quiz)
        return StreamingResponse(
            xml_buffer,
            media_type="application/xml",
            headers={"Content-Disposition": "attachment; filename=quiz.xml"},
        )

    else:
        raise HTTPException(status_code=400, detail="Unsupported file type")