from io import BytesIO
import pandas as pd
from docx import Document
from jinja2 import Template
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from lxml import etree

def generate_pdf(quiz_data):
    # Create an in-memory buffer to store the PDF
    buffer = BytesIO()

    # Initialize the PDF document
    doc = SimpleDocTemplate(buffer, pagesize=letter)
    styles = getSampleStyleSheet()
    story = []

    # Add a title
    title = Paragraph("Quiz Export", styles['Title'])
    story.append(title)
    story.append(Spacer(1, 12))

    # Add each question to the PDF
    for question in quiz_data["quiz"]:
        question_text = Paragraph(f"<b>{question['question_id']}. {question['question']}</b>", styles['Heading2'])
        story.append(question_text)

        # Handle options based on question type
        if question["type"] == "True/False":
            story.append(Paragraph("A. True", styles['Normal']))
            story.append(Paragraph("B. False", styles['Normal']))
        elif question["options"]:
            for idx, option in enumerate(question["options"]):
                option_text = f"{chr(65 + idx)}. {option}"
                story.append(Paragraph(option_text, styles['Normal']))

        # Add answer and explanation
        if question["type"] == "True/False":
            answer_text = f"<b>Answer:</b> {'True' if question['answer'] else 'False'}"
        else:
            answer_text = f"<b>Answer:</b> {question['options'][question['answer']]}"
        explanation_text = f"<b>Explanation:</b> {question['explanation']}"
        story.append(Paragraph(answer_text, styles['Normal']))
        story.append(Paragraph(explanation_text, styles['Italic']))
        story.append(Spacer(1, 12))

    # Build the PDF
    doc.build(story)

    # Reset buffer position
    buffer.seek(0)
    return buffer

def generate_docx(quiz_data):
    doc = Document()
    doc.add_heading("Quiz Export", level=1)
    for question in quiz_data["quiz"]:
        doc.add_heading(f"{question['question_id']}. {question['question']}", level=2)

        # Handle options based on question type
        if question["type"] == "True/False":
            doc.add_paragraph("A. True", style="List Bullet")
            doc.add_paragraph("B. False", style="List Bullet")
        elif question["options"]:
            for option in question["options"]:
                doc.add_paragraph(option, style="List Bullet")

        # Add answer and explanation
        if question["type"] == "True/False":
            doc.add_paragraph(f"Answer: {'True' if question['answer'] else 'False'}", style="Intense Quote")
        else:
            doc.add_paragraph(f"Answer: {question['options'][question['answer']]}", style="Intense Quote")
        doc.add_paragraph(f"Explanation: {question['explanation']}", style="Normal")

    # Save to buffer
    buffer = BytesIO()
    doc.save(buffer)
    buffer.seek(0)
    return buffer

def generate_csv(quiz_data):
    data = []
    for question in quiz_data["quiz"]:
        row = {
            "Question ID": question["question_id"],
            "Question": question["question"],
            "Options": "; ".join(question["options"]) if question["options"] else "True; False",
            "Answer": "True" if question["type"] == "True/False" and question["answer"] else (
                "False" if question["type"] == "True/False" else question["options"][question["answer"]]
            ),
            "Explanation": question["explanation"],
            "Difficulty": question["difficulty"],
            "Type": question["type"],
        }
        data.append(row)
    df = pd.DataFrame(data)
    buffer = BytesIO()
    df.to_csv(buffer, index=False)
    buffer.seek(0)
    return buffer

from bson import ObjectId

def convert_object_ids_to_strings(data):
    """
    Recursively converts all ObjectId instances in the data to strings.
    """
    if isinstance(data, dict):
        return {key: convert_object_ids_to_strings(value) for key, value in data.items()}
    elif isinstance(data, list):
        return [convert_object_ids_to_strings(item) for item in data]
    elif isinstance(data, ObjectId):
        return str(data)
    else:
        return data

def generate_json(quiz_data):
    # Remove _id and user_id fields
    quiz_data.pop("_id", None)  # Remove _id if it exists
    quiz_data.pop("user_id", None)  # Remove user_id if it exists

    # Convert ObjectIds to strings for JSON serialization
    return convert_object_ids_to_strings(quiz_data)

def generate_moodle_xml(quiz_data):
    # Create the root <quiz> element
    root = etree.Element("quiz")

    for question in quiz_data["quiz"]:
        if question["type"] == "True/False":
            # Create a True/False question
            q_element = etree.SubElement(root, "question", type="truefalse")
            name = etree.SubElement(q_element, "name")
            text_name = etree.SubElement(name, "text")
            text_name.text = question["question"]

            question_text = etree.SubElement(q_element, "questiontext", format="html")
            text_question = etree.SubElement(question_text, "text")
            text_question.text = f"<p>{question['question']}</p>"

            # Add true and false answers
            true_answer = etree.SubElement(q_element, "answer", fraction="100" if question["answer"] else "0")
            text_true = etree.SubElement(true_answer, "text")
            text_true.text = "true"

            false_answer = etree.SubElement(q_element, "answer", fraction="0" if question["answer"] else "100")
            text_false = etree.SubElement(false_answer, "text")
            text_false.text = "false"

        elif question["type"] in ["MCQ", "FillBlanks"]:
            # Treat FillBlanks as MCQ
            q_element = etree.SubElement(root, "question", type="multichoice")
            name = etree.SubElement(q_element, "name")
            text_name = etree.SubElement(name, "text")
            text_name.text = question["question"]

            question_text = etree.SubElement(q_element, "questiontext", format="html")
            text_question = etree.SubElement(question_text, "text")
            text_question.text = f"<p>{question['question']}</p>"

            # Add options as answers
            for idx, option in enumerate(question["options"]):
                answer = etree.SubElement(q_element, "answer", fraction="100" if idx == question["answer"] else "0")
                text_answer = etree.SubElement(answer, "text")
                text_answer.text = option

            # Add <single>true</single> for MCQ
            single = etree.SubElement(q_element, "single")
            single.text = "true"

    # Convert the XML tree to bytes
    xml_bytes = etree.tostring(root, pretty_print=True, xml_declaration=True, encoding="UTF-8")
    return BytesIO(xml_bytes)