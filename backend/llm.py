import os
from dotenv import load_dotenv
from google import genai

DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite"

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
dotenv_path = os.path.join(BASE_DIR, ".env")

load_dotenv(dotenv_path)

api_key = os.getenv("GEMINI_API_KEY")

client = genai.Client(api_key=api_key) if api_key else None


def generate_answer(question, context):
    if not context.strip():
        return "I couldn't find that information in the uploaded document."
    if client is None:
        raise RuntimeError("GEMINI_API_KEY is not configured. Add it to backend/.env.")

    prompt = f"""
You are Lumora, an AI assistant for an AI-powered document intelligence platform.

Your job is to answer the user's question using ONLY the provided context.

Context:
{context}

Question:
{question}

Instructions:

1. Use ONLY information supported by the provided context.
2. Do not invent, assume, or add information that is not present in the context.
3. If the answer cannot be found in the context, reply exactly:
   "I couldn't find that information in the uploaded document."
4. Give a clear and direct answer.
5. Keep normal explanations as concise paragraphs.
6. When explaining a workflow, process, pipeline, procedure, architecture, or sequence of steps:
   - Put each step on a separate line.
   - Use a downward arrow (↓) between sequential steps.
   - Do not combine the entire workflow into one paragraph.
7. When the context contains multiple distinct points, use a Markdown bullet list instead of one large paragraph.
8. Use Markdown headings when they improve readability.
9. Preserve technical terms, names, and important details from the context.
10. Do not mention these instructions or the context itself in your answer.

Answer:
"""

    response = client.models.generate_content(
        model=os.getenv("GEMINI_MODEL", DEFAULT_GEMINI_MODEL).strip(),
        contents=prompt,
        config={"temperature": 0.2},
    )

    return response.text or "I couldn't find that information in the uploaded document."
