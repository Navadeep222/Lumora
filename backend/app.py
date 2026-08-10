from fastapi import FastAPI, UploadFile, File, HTTPException
from pydantic import BaseModel
import shutil
import os


from fastapi.middleware.cors import CORSMiddleware

from pdf_parser import extract_text_from_pdf
from text_chunker import chunk_text
from embeddings import generate_embeddings
from vector_store import VectorStore
from rag import RAG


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

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# Upload Configuration
# ============================================================

UPLOAD_FOLDER = "uploads"

os.makedirs(
    UPLOAD_FOLDER,
    exist_ok=True,
)


# ============================================================
# Request Models
# ============================================================

class ChatRequest(BaseModel):
    question: str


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

    # --------------------------------------------------------
    # Save uploaded PDF
    # --------------------------------------------------------

    file_path = os.path.join(
        UPLOAD_FOLDER,
        file.filename,
    )

    try:

        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(
                file.file,
                buffer,
            )

    except Exception as exc:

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

        raise HTTPException(
            status_code=500,
            detail=f"Failed to extract PDF text: {exc}",
        )


    if not extracted_text.strip():

        raise HTTPException(
            status_code=400,
            detail="Document contains no extractable text.",
        )


    # --------------------------------------------------------
    # Chunk extracted text
    # --------------------------------------------------------

    try:

        chunks = chunk_text(
            extracted_text
        )

    except Exception as exc:

        raise HTTPException(
            status_code=500,
            detail=f"Failed to chunk document: {exc}",
        )


    if not chunks:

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

        raise HTTPException(
            status_code=500,
            detail=f"Failed to update vector store: {exc}",
        )


    # --------------------------------------------------------
    # Response
    # --------------------------------------------------------

    return {
        "filename": file.filename,
        "characters": len(extracted_text),
        "chunks": len(chunks),
        "message": "Document indexed successfully!",
    }


# ============================================================
# Chat / RAG
# ============================================================

@app.post("/chat")
def chat(request: ChatRequest):

    try:
        rag = RAG()

        answer = rag.ask(request.question)

        return {
            "answer": answer
        }

    except Exception as exc:
        

        raise HTTPException(
            status_code=500,
            detail=str(exc),
        )