from fastapi import FastAPI, UploadFile, File, HTTPException
from pydantic import BaseModel
import shutil
import os
from pathlib import Path
from uuid import uuid4


from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from pdf_parser import extract_text_from_pdf
from text_chunker import chunk_text
from embeddings import generate_embeddings
from vector_store import VectorStore
from rag import RAG

BASE_DIR = Path(__file__).resolve().parent


# ============================================================
# FastAPI Application
# ============================================================

app = FastAPI(
    title="LUMORA API",
    version="1.0.0",
    description="AI-powered Document Intelligence Platform",
)


# ============================================================
# CORS
# ============================================================

load_dotenv(BASE_DIR / ".env")
allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# Upload Configuration
# ============================================================

UPLOAD_FOLDER = BASE_DIR / "uploads"

os.makedirs(
    str(UPLOAD_FOLDER),
    exist_ok=True,
)


# ============================================================
# Request Models
# ============================================================

class ChatRequest(BaseModel):
    question: str
    is_first_message: bool = False


# ============================================================
# Home
# ============================================================

@app.get("/")
def home():
    return {
        "message": "Welcome to LUMORA API 🚀"
    }


# ============================================================
# PDF Upload + Indexing
# ============================================================

@app.post("/upload")
async def upload_pdf(
    file: UploadFile = File(...)
):

    # --------------------------------------------------------
    # Validate file
    # --------------------------------------------------------

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="No filename provided.",
        )

    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported.",
        )

    max_upload_size = 50 * 1024 * 1024
    if file.size is not None and file.size > max_upload_size:
        raise HTTPException(
            status_code=413,
            detail="This PDF is larger than the 50 MB upload limit.",
        )

    # --------------------------------------------------------
    # Save uploaded PDF
    # --------------------------------------------------------

    # Never use a client supplied path as a filesystem path.
    safe_filename = Path(file.filename).name
    if not safe_filename or safe_filename in {".", ".."}:
        raise HTTPException(status_code=400, detail="Invalid filename.")
    file_path = UPLOAD_FOLDER / f"{uuid4().hex}_{safe_filename}"

    try:

        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(
                file.file,
                buffer,
            )

    except Exception as exc:
        file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=500,
            detail=f"Failed to save uploaded file: {exc}",
        )


    # --------------------------------------------------------
    # Extract PDF text
    # --------------------------------------------------------

    try:

        extracted_text = extract_text_from_pdf(
            file_path
        )

    except Exception as exc:

        file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=400,
            detail=f"Could not read this PDF. Make sure it is valid and not password-protected. {exc}",
        )


    if not extracted_text.strip():
        file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=400,
            detail="This PDF has no selectable text. Scanned PDFs need OCR before they can be indexed.",
        )


    # --------------------------------------------------------
    # Chunk extracted text
    # --------------------------------------------------------

    try:

        chunks = chunk_text(
            extracted_text
        )

    except Exception as exc:
        file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=500,
            detail=f"Failed to chunk document: {exc}",
        )


    if not chunks:
        file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=400,
            detail="Document contains no usable text chunks.",
        )


    # --------------------------------------------------------
    # Generate embeddings
    # --------------------------------------------------------

    try:

        embeddings = generate_embeddings(
            chunks
        )

    except Exception as exc:
        file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate embeddings: {exc}",
        )


    # --------------------------------------------------------
    # Update Vector Store
    #
    # IMPORTANT:
    #
    # If an existing FAISS index exists:
    #     ADD the new document
    #
    # Otherwise:
    #     CREATE a new index
    #
    # This prevents older PDFs from being overwritten.
    # --------------------------------------------------------

    try:

        store = VectorStore()

        # Try loading the existing vector database.
        store.load()

        if store.index is None:

            # First document
            store.create_index(
                embeddings,
                chunks,
            )

        else:

            # Additional document
            store.add_documents(
                embeddings,
                chunks,
            )

        # Persist updated vector store
        store.save()

    except Exception as exc:
        file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=500,
            detail=f"Failed to update vector store: {exc}",
        )


    # --------------------------------------------------------
    # Response
    # --------------------------------------------------------

    return {
        "filename": safe_filename,
        "characters": len(extracted_text),
        "chunks": len(chunks),
        "message": "Document indexed successfully!",
    }


# ============================================================
# Chat / RAG
# ============================================================

@app.post("/chat")
def chat(request: ChatRequest):

    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Enter a question to continue.")

    try:
        rag = RAG()

        answer = rag.ask(
            request.question,
            is_first_message=request.is_first_message,
        )

        return {
            "answer": answer
        }

    except Exception as exc:
        

        raise HTTPException(
            status_code=500,
            detail=str(exc),
        )
