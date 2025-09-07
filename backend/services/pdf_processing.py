from PyPDF2 import PdfReader
from PIL import Image
from io import BytesIO
from typing import List

def extract_text_from_pdf(file_content: bytes) -> str:
    """Extract text from a PDF file."""
    reader = PdfReader(BytesIO(file_content))
    text = ""
    for page in reader.pages:
        text += page.extract_text() or ""
    return text

def extract_images_from_pdf(file_content: bytes) -> List[Image.Image]:
    """Extract images from a PDF file."""
    from PyPDF2 import PdfReader
    from PyPDF2.generic import NameObject, IndirectObject

    reader = PdfReader(BytesIO(file_content))
    images = []

    for page in reader.pages:
        if '/XObject' in page['/Resources']:
            xObject = page['/Resources']['/XObject'].get_object()
            for obj in xObject:
                if xObject[obj]['/Subtype'] == '/Image':
                    size = (xObject[obj]['/Width'], xObject[obj]['/Height'])
                    data = xObject[obj].get_data()
                    try:
                        # Handle different image modes (RGB, CMYK, etc.)
                        if xObject[obj]['/ColorSpace'] == '/DeviceRGB':
                            mode = "RGB"
                        elif xObject[obj]['/ColorSpace'] == '/DeviceCMYK':
                            mode = "CMYK"
                        elif xObject[obj]['/ColorSpace'] == '/DeviceGray':
                            mode = "L"  # Grayscale
                        else:
                            mode = "RGB"  # Default to RGB
                        
                        image = Image.frombytes(mode, size, data)
                        images.append(image)
                    except Exception as e:
                        print(f"Error processing image: {e}")
    return images

def extract_pdf_title(file_content: bytes) -> str:
    """Extract the title of a PDF file."""
    from PyPDF2 import PdfReader

    reader = PdfReader(BytesIO(file_content))
    metadata = reader.metadata
    if metadata and "/Title" in metadata:
        return metadata["/Title"]

    # Extract first line as potential title
    for page in reader.pages:
        text = page.extract_text()
        if text:
            return text.strip().split("\n")[0]  # Return first non-empty line

    return None