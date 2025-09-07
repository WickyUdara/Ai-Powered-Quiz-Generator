
import requests

from typing import Dict, Optional
from urllib.parse import urlparse, parse_qs
import re
from schemas.upload import FileUploadSchema
from config import SUPADATA_API_KEY

def extract_video_id(url: str) -> Optional[str]:
    """
    Extracts the video ID from a YouTube URL.
    Supports formats like:
    - https://www.youtube.com/watch?v=VIDEO_ID
    - https://youtu.be/VIDEO_ID
    """
    parsed_url = urlparse(url)
    if parsed_url.hostname == "youtu.be":
        # For short URLs like https://youtu.be/VIDEO_ID
        return parsed_url.path[1:]  # Video ID is the path after "youtu.be/"
    elif parsed_url.hostname in ("www.youtube.com", "youtube.com"):
        # For full URLs like https://www.youtube.com/watch?v=VIDEO_ID
        query_params = parse_qs(parsed_url.query)
        video_id = query_params.get("v", [None])[0]  # Get the 'v' parameter
        return video_id
    return None



def fetch_youtube_transcript(video_id: str) -> str:
    """
    Fetches the transcript of a YouTube video using its URL via the Supadata AI API.
    """

    endpoint = 'https://api.supadata.ai/v1/youtube/transcript'

    video_url = f"https://www.youtube.com/watch?v={video_id}"

    headers = {
        "x-api-key": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiIsImtpZCI6IjEifQ.eyJpc3MiOiJuYWRsZXMiLCJpYXQiOiIxNzQ4NTMxMDUxIiwicHVycG9zZSI6ImFwaV9hdXRoZW50aWNhdGlvbiIsInN1YiI6ImExODgyMGM4OWM4NzRmM2I5M2VjMTlkZTQ1ZDRmNjZkIn0.ba6tjU2auUo1vYnT7_g4Av2VXdMGNmxNhBJ3puOEOKs"
    }

    params = {
        "url": video_url,
        "text": "true",  # Plain text format
        'lang': 'en'
    }

    try:
        response = requests.get(endpoint, headers=headers, params=params)

        if response.status_code == 200:
            data = response.json()
            transcript = data.get("content", "")
            language = data.get("lang", "unknown")
            return transcript
        else:
            raise Exception(f"Error fetching transcript: {response.text}")

    except requests.RequestException as e:
        raise Exception(f"Request failed: {str(e)}")

def process_transcript(transcript: str, video_id: str) -> Dict:
    """
    Processes the transcript by splitting it into chunks and extracting metadata.
    """
    # Example: Split the transcript into chunks of 500 characters
    chunk_size = 500
    chunks = [transcript[i : i + chunk_size] for i in range(0, len(transcript), chunk_size)]
    title = extract_youtube_video_title(video_id)
    if not title:
        title = transcript[0:50]
    return {
        "chunks": chunks,
        "title": title,
    }

def extract_video_id(url: str) -> Optional[str]:
    """
    Extracts the video ID from a YouTube URL.
    Supports formats like:
    - https://www.youtube.com/watch?v=VIDEO_ID
    - https://youtu.be/VIDEO_ID
    """
    parsed_url = urlparse(url)
    if parsed_url.hostname == "youtu.be":
        return parsed_url.path[1:]  # Video ID is the path after "youtu.be/"
    elif parsed_url.hostname in ("www.youtube.com", "youtube.com"):
        query_params = parse_qs(parsed_url.query)
        return query_params.get("v", [None])[0]  # Get the 'v' parameter
    return None


def extract_youtube_video_title(video_id: str) -> str:
    """
    Extracts the title of a YouTube video using its video ID.
    This uses the pytube library to retrieve the video's metadata.
    """
    try:
        endpoint = "https://api.supadata.ai/v1/youtube/video"
        params = {
            "id": video_id
        }
        headers = {
            "x-api-key": SUPADATA_API_KEY
        }

        response = requests.get(endpoint, headers=headers, params=params)

        if response.status_code == 200:
            data = response.json()
            title = data.get("title", None)
            return title
        else:
            raise Exception(f"Error fetching video: {response.text}")
    except Exception as e:
        raise ValueError(f"Error extracting video title: {str(e)}")

def process_uploaded_youtube_url(url: str, current_user: dict):
    
    return FileUploadSchema(
        file=url,
        filename=url,
        user_id=str(current_user["_id"])
    )