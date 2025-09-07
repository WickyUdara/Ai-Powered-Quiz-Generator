from openai import OpenAI
from config import OPENAI_API_KEY
from io import BytesIO

client = OpenAI(api_key=OPENAI_API_KEY)


def extract_text_from_audio(audio_file_content: BytesIO, filename: str) -> str:
    transcription = client.audio.transcriptions.create(
        model="whisper-1", 
        file=(filename, audio_file_content), 
        response_format="text"
    )
    return transcription