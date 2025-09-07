from docx import Document
from PIL import Image
from io import BytesIO
from typing import List

def extract_text_from_docx(file_content: bytes) -> str:
    """Extract text from a Word (.docx) file."""
    doc = Document(BytesIO(file_content))
    text = ""
    for paragraph in doc.paragraphs:
        text += paragraph.text + "\n"
    return text

def extract_images_from_docx(file_content: bytes) -> List[Image.Image]:
    """Extract images from a Word (.docx) file."""
    doc = Document(BytesIO(file_content))
    images = []
    
    # Accessing images in the document
    for rel in doc.part.rels.values():
        if "image" in rel.target_ref:
            image_part = rel.target_part
            image_bytes = image_part.blob
            try:
                image = Image.open(BytesIO(image_bytes))
                images.append(image)
            except Exception as e:
                print(f"Error processing image: {e}")
    
    return images

def extract_docx_title(file_content: bytes) -> str:
    """Extract the title of a DOCX file."""
    doc = Document(BytesIO(file_content))
    if doc.core_properties.title:
        return doc.core_properties.title
    
    # If no title in metadata, extract first heading or first line
    for para in doc.paragraphs:
        if para.style.name.startswith("Heading") or para.text.strip():
            return para.text.strip()
    
    return None