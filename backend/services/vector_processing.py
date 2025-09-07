import nltk
from langchain.text_splitter import NLTKTextSplitter
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_community.vectorstores import Chroma
from langchain_community.vectorstores import FAISS
from typing import List
from config import GEMINI_API_KEY

# Download NLTK data
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')
    nltk.download('punkt_tab')

def chunk_text(text: str) -> List[str]:
    """Chunk text using NLTK."""
    splitter = NLTKTextSplitter(chunk_size=1000)
    return splitter.split_text(text)

# def create_vector_store(chunks: List[str]) -> Chroma:
#     """Create a vector store using Chroma DB and Google Generative AI embeddings."""
#     embeddings = GoogleGenerativeAIEmbeddings(
#         model="models/embedding-001",
#         google_api_key=GEMINI_API_KEY
#         )
#     vector_store = Chroma.from_texts(chunks, embedding=embeddings)
#     return vector_store

# def retrieve_relevant_context(vector_store: Chroma, query: str, k: int = 3) -> List[str]:
#     """Retrieve top-k most relevant text chunks using similarity search."""
#     results = vector_store.similarity_search(query, k=k)
#     return [doc.page_content for doc in results]

def create_vector_store(chunks: List[str]) -> FAISS:
    """Create a vector store using FAISS and Google Generative AI embeddings."""
    embeddings = GoogleGenerativeAIEmbeddings(
        model="models/embedding-001",
        google_api_key=GEMINI_API_KEY
    )
    vector_store = FAISS.from_texts(chunks, embedding=embeddings)
    return vector_store

def retrieve_relevant_context(vector_store: FAISS, query: str, k: int = 5) -> List[str]:
    """Retrieve top-k most relevant text chunks using FAISS similarity search."""
    results = vector_store.similarity_search(query, k=k)
    return [doc.page_content for doc in results]