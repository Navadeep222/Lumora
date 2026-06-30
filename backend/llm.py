import os
from dotenv import load_dotenv
from google import genai

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
dotenv_path = os.path.join(BASE_DIR, ".env")

load_dotenv(dotenv_path)

api_key = os.getenv("GEMINI_API_KEY")

client = genai.Client(api_key=api_key)


def generate_answer(question, context):
    prompt = f"""
You are DocMind, an AI assistant that answers questions ONLY using the provided context.

Context:
{context}

Question:
{question}

Instructions:
- Answer only using the provided context.
- If the answer is not found, reply:
"I couldn't find that information in the uploaded document."

Answer:
"""

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt
    )

    return response.text