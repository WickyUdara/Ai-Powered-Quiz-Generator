from schemas.upload import FileUploadSchema
from crawl4ai import AsyncWebCrawler
from urllib.parse import urlparse
from bs4 import BeautifulSoup
from .vector_processing import chunk_text

def extract_header_title(html_content, url):

    soup = BeautifulSoup(html_content, 'html.parser')
    # Try to extract the <title> tag
    if soup.title:
        return soup.title.string  # Return the text inside the <title> tag
    
    # Fallback to <h1> if <title> is missing
    h1_tag = soup.find('h1')
    if h1_tag:
        return h1_tag.get_text(strip=True)
    
    # Fallback to <h2> if <h1> is also missing
    h2_tag = soup.find('h2')
    if h2_tag:
        return h2_tag.get_text(strip=True)
    
    parsed_url = urlparse(url)
    domain = parsed_url.netloc  # Extracts the network location (e.g., 'www.example.com')
    
    # Remove 'www.' prefix if present
    if domain.startswith("www."):
        domain = domain[4:]
    
    # If no header is found, return None
    return domain


def extract_text_from_html(html_content):
    # Parse the HTML content using BeautifulSoup
    soup = BeautifulSoup(html_content, 'html.parser')

    # Remove unwanted tags: header, footer, nav, aside, script, style
    for tag in soup(['header', 'footer', 'nav', 'aside', 'script', 'style']):
        tag.decompose()

    # Initialize a variable to store the extracted text
    extracted_text = ""

    # Define a list of tag categories and their respective processing order
    tag_order = [
        ('h1', 'Header'),
        ('h2', 'Header'),
        ('h3', 'Header'),
        ('h4', 'Header'),
        ('h5', 'Header'),
        ('h6', 'Header'),
        ('p', 'Paragraph'),
        ('article', 'Article'),
        ('ul', 'List'),
        ('ol', 'List'),
        ('li', 'ListItem'),
        ('table', 'Table'),
        ('img', 'ImageAlt')
    ]

    # Extract text from each category in order
    for tag, category in tag_order:
        elements = soup.find_all(tag)

        for element in elements:
            if category == 'Header':
                extracted_text += f"\n{element.get_text(separator='\n', strip=True)}\n"
            elif category == 'Paragraph':
                extracted_text += f"\n{element.get_text(separator='\n', strip=True)}\n"
            elif category == 'Article':
                extracted_text += f"\nArticle: {element.get_text(separator='\n', strip=True)}\n"
            elif category == 'List':
                for li in element.find_all('li'):
                    extracted_text += f"- {li.get_text(separator='\n', strip=True)}\n"
            elif category == 'ListItem':
                extracted_text += f"- {element.get_text(separator='\n', strip=True)}\n"
            elif category == 'Table':
                extracted_text += f"\nTable:\n"
                for row in element.find_all('tr'):
                    cells = row.find_all(['td', 'th'])
                    row_text = " | ".join(
                        [cell.get_text(separator=' ', strip=True) for cell in cells])
                    extracted_text += f"{row_text}\n"
            elif category == 'ImageAlt':
                alt_text = element.get('alt', '').strip()
                if alt_text:
                    extracted_text += f"Image Alt Text: {alt_text}\n"

    return extracted_text
    


def extract_text_from_webpage(url, result):
    try:

        # Validate the result
        if not result or not hasattr(result, "markdown") or not result.markdown:
            print("No content extracted from the webpage.")
            return None

        # Print the first 300 characters of the extracted text
        print(f"Extracted Text Preview:\n{result.markdown[:300]}...\n")

        # Extract text from HTML and chunk it
        text = extract_text_from_html(result.cleaned_html)
        print(f"Extracted Text Length: {len(text)} characters\n")
        chunks = chunk_text(text)
        print(f"Number of Chunks: {len(chunks)}\n")
        title = extract_header_title(result.cleaned_html, url)
        print(f"Extracted Title: {title}\n")

        return {
            "chunks": chunks,
            "title": title,
        }

    except Exception as e:
        print(f"An error occurred while extracting content: {e}")
        return None





def process_uploaded_web_url(url, current_user):
    
    return FileUploadSchema(
        file=url,
        filename=url,
        user_id=str(current_user["_id"])
    )