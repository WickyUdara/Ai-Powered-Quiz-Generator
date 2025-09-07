from pptx import Presentation
from PIL import Image
from io import BytesIO
from typing import List

def extract_text_from_pptx(file_content: bytes) -> str:
    """Extract text from a PowerPoint (.pptx) file."""
    presentation = Presentation(BytesIO(file_content))
    text = ""
    
    for slide in presentation.slides:
        for shape in slide.shapes:
            if hasattr(shape, "text"):
                text += shape.text + "\n"
    return text

def extract_images_from_pptx(file_content: bytes) -> List[Image.Image]:
    """Extract images from a PowerPoint (.pptx) file."""
    presentation = Presentation(BytesIO(file_content))
    images = []
    
    for slide in presentation.slides:
        for shape in slide.shapes:
            if shape.shape_type == 13:  # 13 corresponds to picture type
                image = shape.image
                image_bytes = image.blob
                try:
                    img = Image.open(BytesIO(image_bytes))
                    images.append(img)
                except Exception as e:
                    print(f"Error processing image: {e}")
    
    return images

def extract_pptx_title(file_content: bytes) -> str:
    """Extract the title of a PPTX file."""
    presentation = Presentation(BytesIO(file_content))
    if presentation.core_properties.title:
        return presentation.core_properties.title
    
    # If no title metadata, extract title from the first slide
    for slide in presentation.slides:
        for shape in slide.shapes:
            if hasattr(shape, "text") and shape.text.strip():
                return shape.text.strip()
    
    return None