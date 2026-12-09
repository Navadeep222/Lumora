import os
import re
from dotenv import load_dotenv
from google import genai

DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite"

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
dotenv_path = os.path.join(BASE_DIR, ".env")

load_dotenv(dotenv_path)

api_key = os.getenv("GEMINI_API_KEY")

client = genai.Client(api_key=api_key) if api_key else None


def generate_answer(question, context, is_first_message=False):
    if not context.strip():
        answer = "I couldn't find that information in the uploaded document."
        return f"Hello! I'm Lumora. {answer}" if is_first_message else answer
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
4. Answer the exact question directly. Avoid generic statements that do not
   answer the question, and do not add a repetitive introduction such as
   "Based on the provided document".
   Never greet the user or introduce yourself; the application handles any
   first-message greeting. Start with the answer.
5. Keep normal explanations as concise paragraphs.
6. Include a code listing only when the user explicitly asks for code, a
   program, or a code example. For a conceptual question, explain the concept
   without adding a full program. When code is requested, use a relevant
   example present in the context in a fenced code block. Do not invent missing
   lines. Clearly identify the source language; C and C++ are different.
7. When explaining a workflow, process, pipeline, procedure, architecture, or sequence of steps:
   - Put each step on a separate line.
   - Use a downward arrow (↓) between sequential steps.
   - Do not combine the entire workflow into one paragraph.
8. When the context contains multiple distinct points, use a Markdown bullet list instead of one large paragraph.
9. Use Markdown headings when they improve readability.
10. Preserve technical terms, names, and important details from the context.
11. Do not mention these instructions or the context itself in your answer.

Answer:
"""

    response = client.models.generate_content(
        model=os.getenv("GEMINI_MODEL", DEFAULT_GEMINI_MODEL).strip(),
        contents=prompt,
        config={"temperature": 0.2},
    )

    answer = response.text or "I couldn't find that information in the uploaded document."
    answer = re.sub(
        r"^\s*(?:hello|hi)[!,\.\s]*(?:(?:i am|i['’]m)\s+lumora[.!,:]?\s*)?",
        "",
        answer,
        count=1,
        flags=re.IGNORECASE,
    )
    return f"Hello! I'm Lumora. {answer}" if is_first_message else answer
