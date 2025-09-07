from PIL import Image
from io import BytesIO
from fastapi import UploadFile
from models.upload_data import UploadData
from schemas.upload import FileUploadSchema, TextProcessSchema
from database import upload_collection
from datetime import datetime
from typing import List
from .pdf_processing import (
    extract_text_from_pdf,
    extract_images_from_pdf,
    extract_pdf_title,
)
from .docx_processing import (
    extract_text_from_docx,
    extract_images_from_docx,
    extract_docx_title,
)
from .pptx_processing import (
    extract_text_from_pptx,
    extract_images_from_pptx,
    extract_pptx_title,
)
from .image_processing import extract_text_and_summary_from_images
from .audio_file_processing import extract_text_from_audio
from .vector_processing import chunk_text

def process_file_content(file_content: bytes, file_type: str) -> dict:
    text = ""
    title = ""
    
    if file_type == "pdf":
        text = extract_text_from_pdf(file_content)
        images = extract_images_from_pdf(file_content)
        title = extract_pdf_title(file_content)
        text+= " ".join(extract_text_and_summary_from_images(images))
    elif file_type in ["docx", "doc"]:
        text = extract_text_from_docx(file_content)
        images = extract_images_from_docx(file_content)
        title = extract_docx_title(file_content)
        text+= " ".join(extract_text_and_summary_from_images(images))
    elif file_type in ["pptx", "ppt"]:
        text = extract_text_from_pptx(file_content)
        images = extract_images_from_pptx(file_content)
        title = extract_pptx_title(file_content)
        text+= " ".join(extract_text_and_summary_from_images(images))
    elif file_type in ["jpg", "jpeg", "png", "gif"]:
        images = [Image.open(BytesIO(file_content))]
        text = extract_text_and_summary_from_images(images)        
    else:
        raise ValueError("Unsupported file type")

    if text.strip() == "":
        raise ValueError("No content found in the file")

    chunks = chunk_text(text)

    return {
        "chunks": chunks,
        "title": title,
    }

def process_text_content(text: str) -> dict:
    title = text[:25] + "..."

    chunks = chunk_text(text)

    return {
        "chunks": chunks,
        "title": title,
    }

def process_image_file_content(images: List[FileUploadSchema]) -> dict:
    images = [Image.open(BytesIO(image.file)) for image in images]
    text = " ".join(extract_text_and_summary_from_images(images))

    chunks = chunk_text(text)
    title = text[:25] + "..."

    return {
        "chunks": chunks,
        "title": title,
    }

def process_audio_file_content(file: BytesIO, file_type: str, filename: str) -> dict:
    text = ""
    if file_type in ["mp3", "m4a", "wav", "flac", "ogg", "aac"]:
        text = extract_text_from_audio(file, filename)

    if text.strip() == "":
        raise ValueError("No content found in the file")

    chunks = chunk_text(text)
    title = text[:25] + "..."

    return {
        "chunks": chunks,
        "title": title,
    }

async def process_uploaded_file(file: UploadFile, current_user: dict) -> FileUploadSchema:
    """
    Reads the uploaded file content and validates it using FileUploadSchema.
    """
    file_content = await file.read()
    return FileUploadSchema(
        file=file_content,
        filename=file.filename,
        user_id=str(current_user["_id"])
    )

def process_uploaded_text(text: str, current_user: dict) -> TextProcessSchema:

    return TextProcessSchema(
        file=text.strip(),
        filename="Text: " + text[:25] + "...",
        user_id=str(current_user["_id"])
    )

async def process_uploaded_image_files(files: List[UploadFile]) -> List[Image.Image]:
    """
    Processes the uploaded image files and returns a list of PIL.Image.Image objects.
    Raises an HTTPException if any file is invalid or not an image.
    """
    images = []
    for file in files:
        try:
            # Read the file content
            content = await file.read()

            

            # Attempt to open the file as an image
            img = await Image.open(BytesIO(content))

            # Append the valid image to the list
            images.append(img)

        except Exception as e:
            # Raise an HTTPException with a detailed error message
            raise ValueError(f"Invalid image file '{file.filename}': {str(e)}")

    return images


async def process_uploaded_audio_file(file: UploadFile, current_user: dict) -> FileUploadSchema:
    return FileUploadSchema(
        file=BytesIO(await file.read()),
        filename=file.filename,
        user_id=str(current_user["_id"])
    )


def determine_file_type(filename: str) -> str:
    """
    Determines the file type based on the file extension.
    """
    return filename.split(".")[-1].lower()


def prepare_mongodb_data(upload_data: FileUploadSchema, processed_result: dict) -> UploadData:
    """
    Prepares the data structure for storing in MongoDB.
    """
    return UploadData(
        user_id=upload_data.user_id,
        quiz_ids=[],
        content=processed_result["chunks"],
        topic=processed_result.get("title"),
        filename=upload_data.filename,
        created_at=datetime.now(),
    )


async def store_data_in_mongodb(db_data: UploadData):
    """
    Stores the processed data in MongoDB and returns the result.
    """
    return await upload_collection.insert_one(db_data.model_dump())