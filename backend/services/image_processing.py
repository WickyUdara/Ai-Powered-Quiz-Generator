from concurrent.futures import ThreadPoolExecutor, as_completed
import google.generativeai as genai
from PIL import Image
from typing import List
import time
from config import GEMINI_API_KEY

genai.configure(api_key=GEMINI_API_KEY)

vision_model = genai.GenerativeModel(
    model_name='gemini-2.0-flash-lite', #'gemini-1.5-flash',
    system_instruction=[
        "Your task is to extract all visible text from the image and summarize the key details.",
        "When summarizing, focus on the most important information.",
        "When summarizing, do not include any redundant information.",
        "When summarizing, do not include any information that is not visible in the image.",
        "Output format must be text."
    ])


def process_single_image(image: Image.Image, idx: int):
    print(f"Processing image {idx + 1}...")
    try:
        response = vision_model.generate_content(
            ["Extract all visible text from this image and Summarize the key details of this image:", image])
        result = response.text.strip() if response else ""
        print(f"Text for image {idx + 1}: {result}")
        return result
    except Exception as e:
        print(f"Error processing image {idx + 1}: {e}")
        return ""

def extract_text_and_summary_from_images(images: List[Image.Image]) -> List[str]:
    results = [None] * len(images)  # Preallocate list for ordered insertion
    batch_size = 20
    total_images = len(images)

    for i in range(0, total_images, batch_size):
        batch = images[i:i+batch_size]
        with ThreadPoolExecutor(max_workers=batch_size) as executor:
            futures = {}
            for idx_in_batch, img in enumerate(batch):
                global_idx = i + idx_in_batch
                future = executor.submit(process_single_image, img, global_idx)
                futures[future] = global_idx  # map future to its original index

            for future in as_completed(futures):
                global_idx = futures[future]
                try:
                    result = future.result()
                    results[global_idx] = result
                except Exception as e:
                    print(f"Error in image {global_idx}: {e}")
                    results[global_idx] = " "

        # Respect rate limit
        if (i + batch_size) < total_images:
            print("Rate limit reached. Waiting 60 seconds before next batch...")
            time.sleep(60)

    return results