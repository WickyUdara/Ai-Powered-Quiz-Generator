import google.generativeai as genai
from typing import List
from config import GEMINI_API_KEY, GEMINI_MODEL_NAME

genai.configure(api_key=GEMINI_API_KEY)

model = genai.GenerativeModel(
    model_name=GEMINI_MODEL_NAME,
    system_instruction = [
        "You are a quiz generator.",
        "Generate the quiz by the given context. Use only the given context at the time.",
        "generated questions must not mention the about the provided text.",
        "Output format must be JSON.",
        """
        Generate different types of questions: MCQ, True/False, and Fill in the Blanks.
        MCQ and Fill in the Blanks questions can have 3,4 or 5 options.
        The question JSON should be in the following formats:

        Multiple Choice Question (MCQ):
        {
            "question_id": 1,
            "question": "Question text",
            "options": ["option1", "option2", "option3", "option4"],
            "answer": index of the correct answer in the options list,
            "explanation": "Explain the answer without reffering to the text",
            "difficulty": "Easy, Medium, or Hard",
            "type": "MCQ"
        }

        True/False Question:
        {
            "question_id": 2,
            "question": "True or False: Statement text without reffering to the text",
            "answer": 0 or 1,  # 0 for False, 1 for True,
            "explanation": "Explain why the statement is true or false without reffering to the text",
            "difficulty": "Easy, Medium, or Hard",
            "type": "True/False"
        }

        Fill in the Blanks:
        {
            "question_id": 3,
            "question": "Fill in the blank: question text _____.",
            "options": ["option1", "option2", "option3", "option4"],
            "answer": index of the correct answer in the options list,
            "explanation": "Explain the correct answer without reffering to the text",
            "difficulty": "Easy, Medium, or Hard",
            "type": "FillBlanks"
        }
        """,
        """
        Classify the question's difficulty based on how hard it is to find the answer in the text:
        - Easy: Answer is directly present in the text.
        - Medium: Requires inference or slight reasoning.
        - Hard: Requires multi-step reasoning or deep analysis.
        """
    ]
)

def generate_quiz(context: List[str], topic: str, num_questions: int, difficulty: str, type: List[str]) -> str:
    prompt = f"Context:\n{context}\n\nGenerate {num_questions} questions about {topic} with difficulty level: {difficulty} with {type} types."
    response = model.generate_content(prompt)
    
    return response.text