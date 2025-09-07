from .vector_processing import create_vector_store, retrieve_relevant_context
from .quiz_generator import generate_quiz
from typing import List
from bson import ObjectId
import json
import re
from database import upload_collection

async def generate_and_process_quiz(upload_data_id :str,num_questions: int, difficulty: str, type: List[str]) -> List[str]:
    uploaded_data = await get_content(upload_data_id)
    if not uploaded_data:
        raise Exception("Error fetching content")
    
    query = uploaded_data["topic"]
    context = uploaded_data["content"]

    vector_store = create_vector_store(context)

    relevant_context = retrieve_relevant_context(vector_store, query)

    questions = generate_quiz(relevant_context, query, num_questions, difficulty, type)

    json_data = re.sub(r'^```json\s*', '', questions) # Remove the starting ```json
    json_data = re.sub(r'```$', '', json_data) # Remove the ending ```

    try:
        parsed_data = json.loads(json_data)
    except json.JSONDecodeError as e:
        raise Exception(f"Error parsing JSON: {e}")

    # Ensure parsed_data is a list of questions
    if not isinstance(parsed_data, list):
        print("Parsed data is not a list of questions.")
        raise Exception("Invalid JSON format")

    # Create a list of validated questions
    question_list = []
    for idx, question in enumerate(parsed_data):
        try:
            # Validate and extract fields
            question_obj = {
                "question_id": question.get("question_id", idx + 1),  # Default to index+1 if missing
                "question": question["question"],
                "options": question.get("options", []),  # Optional for True/False questions
                "answer": question["answer"],
                "explanation": question.get("explanation", ""),  # Optional
                "difficulty": question.get("difficulty", difficulty),  # Default to provided difficulty
                "type": question["type"]
            }
            question_list.append(question_obj)
        except KeyError as e:
            print(f"Missing key in question {idx + 1}: {e}")
            raise Exception("Invalid question format")

    return question_list

async def get_content(upload_data_id: str) -> dict:
    try:
        # Fetch the document by its ID
        document = await upload_collection.find_one({"_id": ObjectId(upload_data_id)})
        
        if not document:
            raise Exception("Document not found")
        
        # Extract the content field
        content = document.get("content")
        topic = document.get("topic")
        
        if not content:
            raise Exception("Content not found")
        
        return {"content": content, "topic": topic}
    except Exception as e:
        print(f"Error fetching content: {e}")
        return None