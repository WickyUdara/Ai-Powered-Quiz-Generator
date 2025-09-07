from fastapi import APIRouter, File, UploadFile, Depends, HTTPException
from schemas.upload import FileUploadResponseSchema, youtubeLinkSchema, webLinkSchema, TextUploadSchema
from services.file_service import process_file_content, process_image_file_content, process_audio_file_content, process_uploaded_file, process_uploaded_text, process_text_content, process_uploaded_image_files, determine_file_type, prepare_mongodb_data, store_data_in_mongodb
from database import upload_collection
from utils.auth_middleware import get_current_user
from services.youtube_service import fetch_youtube_transcript, process_transcript, extract_video_id, process_uploaded_youtube_url
from services.web_service import extract_text_from_webpage, process_uploaded_web_url
from typing import List
from crawl4ai import AsyncWebCrawler
import asyncio
from fastapi.concurrency import run_in_threadpool

asyncio.set_event_loop_policy(asyncio.DefaultEventLoopPolicy())
router = APIRouter(prefix="/source", tags=["Sources"])



@router.post("/upload", response_model=FileUploadResponseSchema)
async def upload_file(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):

    try:
        # Step 1: Read and validate the uploaded file
        upload_data = await process_uploaded_file(file, current_user)

        # Step 2: Determine the file type and process the content
        file_type = determine_file_type(upload_data.filename)
        print(file_type)
        processed_result = process_file_content(upload_data.file, file_type)

        # Step 3: Prepare data for MongoDB
        db_data = prepare_mongodb_data(upload_data, processed_result)

        # Step 4: Store the processed data in MongoDB
        result = await store_data_in_mongodb(db_data)

        # Step 5: Return the success response
        return FileUploadResponseSchema(
            message=f"File processed and stored successfully, Topic: {db_data.topic}",
            upload_data_id=str(result.inserted_id)
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
@router.post("/upload_text", response_model=FileUploadResponseSchema)
async def upload_text(
    text_data: TextUploadSchema,
    current_user: dict = Depends(get_current_user)
):
    text = text_data.text
    if not text:
        raise HTTPException(status_code=400, detail="Text data is required")
    
    try:
        # Step 1: Read and validate the uploaded text
        upload_data = process_uploaded_text(text, current_user)
        print("upload_data")
        processed_result = process_text_content(upload_data.file)
        print("processed_result", processed_result)
        # Step 3: Prepare data for MongoDB
        db_data = prepare_mongodb_data(upload_data, processed_result)

        # Step 4: Store the processed data in MongoDB
        result = await store_data_in_mongodb(db_data)

        # Step 5: Return the success response
        return FileUploadResponseSchema(
            message=f"File processed and stored successfully, Topic: {db_data.topic}",
            upload_data_id=str(result.inserted_id)
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
@router.post("/upload_images", response_model=FileUploadResponseSchema)
async def upload_images(
    files: List[UploadFile] = File(...),
    current_user: dict = Depends(get_current_user)
):

    try:
        # Step 1: Read and validate the uploaded file
        upload_data = []
        for file in files:
            upload_data.append(await process_uploaded_file(file, current_user))
        if len(upload_data) > 1:
            upload_data[0].filename += " and more " + str(len(upload_data) - 1) + " images"

        processed_result = process_image_file_content(upload_data)
        # Step 3: Prepare data for MongoDB
        db_data = prepare_mongodb_data(upload_data[0], processed_result)
        # Step 4: Store the processed data in MongoDB
        result = await store_data_in_mongodb(db_data)

        # Step 5: Return the success response
        return FileUploadResponseSchema(
            message=f"File processed and stored successfully, Topic: {db_data.topic}",
            upload_data_id=str(result.inserted_id)
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/upload_audio", response_model=FileUploadResponseSchema)
async def upload_audio_file(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    try:
        # Step 1: Read and validate the uploaded file
        upload_data = await process_uploaded_file(file, current_user)

        # Step 2: Determine the file type and process the content
        file_type = determine_file_type(upload_data.filename)
        print(file_type)
        processed_result = process_audio_file_content(upload_data.file, file_type, upload_data.filename)

        # Step 3: Prepare data for MongoDB
        db_data = prepare_mongodb_data(upload_data, processed_result)

        # Step 4: Store the processed data in MongoDB
        result = await store_data_in_mongodb(db_data)

        # Step 5: Return the success response
        return FileUploadResponseSchema(
            message=f"File processed and stored successfully, Topic: {db_data.topic}",
            upload_data_id=str(result.inserted_id)
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/uploadYtTranscript",  response_model=FileUploadResponseSchema)
async def upload_youtube_transcript(yt_data: youtubeLinkSchema, current_user: dict = Depends(get_current_user)):
    try:
        youtube_link = yt_data.youtube_link 

        if not (youtube_link.startswith("https://www.youtube.com/") or youtube_link.startswith("https://youtu.be/")):
            raise HTTPException(status_code=400, detail="Invalid YouTube link")

        video_id = extract_video_id(youtube_link)

        if not video_id:
            raise HTTPException(status_code=400, detail="Could not extract video ID from the link")
        
        upload_data = process_uploaded_youtube_url(youtube_link, current_user)

        transcript = fetch_youtube_transcript(video_id)

        processed_data = process_transcript(transcript, video_id)

        db_data = prepare_mongodb_data(upload_data, processed_data)

        # Store the processed data in MongoDB
        result = await upload_collection.insert_one(db_data.model_dump())

        # Return success response
        return FileUploadResponseSchema(
            message=f"Transcript processed and stored successfully, Topic: {db_data.topic}",
            upload_data_id=str(result.inserted_id),
        )
    except ValueError as e:
        # Handle specific errors like "Transcript is not available"
        if "Transcript is not available" in str(e):
            raise HTTPException(status_code=400, detail="Transcript is not available for this video.")
        else:
            raise HTTPException(status_code=500, detail=f"Error processing YouTube link: {str(e)}")
    
    except Exception as e:
        print(f"Error processing YouTube link: {str(e)}")  # Log errors for debugging
        raise HTTPException(status_code=500, detail=str(e))



@router.post("/uploadWebData", response_model=FileUploadResponseSchema)
async def upload_web_data(request:webLinkSchema, current_user: dict = Depends(get_current_user)):
    try:
        web_link = request.web_link

        if not (web_link.startswith("https://") or web_link.startswith("http://") or web_link.startswith("www.") ):
            raise HTTPException(status_code=400, detail="Invalid Web link")

        upload_data = process_uploaded_web_url(web_link, current_user)
        

        def run_crawler():

            # Define an async function to run the crawler
            async def run_async_crawler():
                async with AsyncWebCrawler() as crawler:
                    result = await crawler.arun(web_link)
                    return result

            # Run the async function using asyncio.run
            return asyncio.run(run_async_crawler())

        # Run the crawler in a thread pool
        result = await run_in_threadpool(run_crawler)    
        
        processed_data = extract_text_from_webpage(web_link, result)

        if (processed_data and processed_data["title"] == None):
            processed_data["title"] = upload_data.filename
        
        db_data = prepare_mongodb_data(upload_data, processed_data)

        result = await upload_collection.insert_one(db_data.model_dump())

        return FileUploadResponseSchema(
            message=f"Web data extracted and stored successfully, Topic: {db_data.topic}",
            upload_data_id=str(result.inserted_id),
        )

    except HTTPException as http_err:
        raise http_err
    except Exception as e:
        print(f"Error processing web link: {str(e)}")  # Log errors for debugging
        raise HTTPException(status_code=500, detail="Internal Server Error")



@router.get("/get_sources")
async def get_user_quizzes(current_user: dict = Depends(get_current_user)):
    try:
        # Fetch all uploads for the current user
        uploads = await upload_collection.find(
            {"user_id": str(current_user["_id"])},
            {"_id": 1, "filename": 1, "topic": 1, "created_at": 1}
        ).sort("created_at", -1).to_list(length=100)

        # Format the response
        formatted_uploads = [
            {
                "upload_id": str(upload["_id"]),
                "filename": upload["filename"] ,
                "topic": upload["topic"],
                "created_at": upload["created_at"],
            }
            for upload in uploads
        ]

        return formatted_uploads
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"An error occurred: {str(e)}")
    