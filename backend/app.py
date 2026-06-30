from fastapi import FastAPI, UploadFile, File
from pydantic import BaseModel
import shutil
import os

from pdf_parser import extract_text_from_pdf
from text_chunker import chunk_text
from embeddings import generate_embeddings
from vector_store import VectorStore
from rag import RAG


app = FastAPI(
    title="DocMind API",
    version="1.0.0",
    description="AI-powered PDF Chat Application"
)

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


class ChatRequest(BaseModel):
    question: str


@app.get("/")
def home():
    return {"message": "Welcome to DocMind API 🚀"}


@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    file_path = os.path.join(UPLOAD_FOLDER, file.filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    extracted_text = extract_text_from_pdf(file_path)

    chunks = chunk_text(extracted_text)

    embeddings = generate_embeddings(chunks)

    store = VectorStore()
    store.create_index(embeddings, chunks)
    store.save()

    return {
        "filename": file.filename,
        "characters": len(extracted_text),
        "chunks": len(chunks),
        "message": "Document indexed successfully!"
    }


@app.post("/chat")
def chat(request: ChatRequest):
    
    rag = RAG()

    answer = rag.ask(request.question)

    return {
        "answer": answer
    }