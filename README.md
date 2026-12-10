# LUMORA

**LUMORA** is a document question-answering assistant that lets users upload PDFs and ask questions about their contents. It retrieves relevant passages from the uploaded documents and uses them to ground its answers.

## How it works

### Document upload and indexing

```mermaid
flowchart TD
    A[User selects PDF] --> B[React frontend uploads PDF]
    B --> C[FastAPI validates and saves file]
    C --> D[PyMuPDF extracts text]
    D --> E[Text is split into overlapping chunks]
    E --> F[Sentence Transformers creates embeddings]
    F --> G[FAISS stores vectors and chunks]
```

### Question answering

```mermaid
flowchart TD
    A[User asks a question] --> B[FastAPI receives question]
    B --> C[Create question embedding]
    C --> D[Hybrid retrieval: FAISS and keyword search]
    D --> E[Select up to 6 relevant chunks]
    E --> F[Gemini generates a grounded answer]
    F --> G[Answer appears in the chat]
```

## Features

- Upload and index text-based PDF documents.
- Ask questions using the content of the indexed documents.
- Retrieve context using semantic vector search and keyword matching.
- Display answers with Markdown formatting and syntax-highlighted code.
- Store document vectors locally in FAISS.
- Provide backend endpoints for PDF upload and chat.

## Technology

| Part | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite |
| Backend API | Python, FastAPI |
| PDF text extraction | PyMuPDF |
| Text splitting | LangChain text splitters |
| Embeddings | Sentence Transformers, `all-MiniLM-L6-v2` |
| Vector search | FAISS |
| Answer generation | Google Gemini API |

## Repository structure

```text
.
├── backend/
│   ├── app.py                 # FastAPI application and API routes
│   ├── pdf_parser.py          # PDF text extraction
│   ├── text_chunker.py        # Splits extracted text into chunks
│   ├── embeddings.py          # Sentence Transformers embeddings
│   ├── vector_store.py        # FAISS indexing and hybrid retrieval
│   ├── rag.py                 # Retrieval-augmented question answering
│   ├── llm.py                 # Gemini answer generation
│   ├── requirements.txt       # Python dependencies
│   ├── uploads/               # Uploaded PDFs (local, ignored by Git)
│   └── vector_db/             # Local FAISS data (ignored by Git)
├── frontend/
│   ├── src/                   # React application source
│   ├── package.json           # Frontend dependencies and commands
│   └── .env.example           # Frontend environment example
├── docs/
│   ├── LUMORA_PROJECT_STUDY_GUIDE.md
│   └── LUMORA_BENCHMARK_RESULTS.md
└── PROJECT_SETUP.md
```

## Requirements

- Python 3.11 or newer
- Node.js 20.19+ or 22.12+
- A Google Gemini API key for generated answers

## Run locally on Windows

### 1. Set up the backend

Open PowerShell in the project folder:

```powershell
python -m venv backend/venv
backend/venv/Scripts/Activate.ps1
python -m pip install -r backend/requirements.txt
Copy-Item backend/.env.example backend/.env
```

Add your Gemini API key to `backend/.env`:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Start the backend from the project root:

```powershell
python -m uvicorn app:app --app-dir backend --reload
```

The API runs at `http://127.0.0.1:8000`. Interactive API documentation is available at `http://127.0.0.1:8000/docs`.

The embedding model is downloaded the first time it is needed. Scanned PDFs without selectable text are not supported unless OCR is added.

### 2. Set up the frontend

Open a second PowerShell terminal:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

The frontend uses `http://127.0.0.1:8000` by default. To use a different backend URL, set `VITE_API_URL` in `frontend/.env`.

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/` | Check that the API is running |
| `POST` | `/upload` | Upload and index a PDF |
| `POST` | `/chat` | Ask a question about indexed documents |

Use the interactive API page at `http://127.0.0.1:8000/docs` to inspect requests and responses.

## Benchmark

A local benchmark was run on **2 PDFs (56 pages, 80 text chunks)**:

- Total ingestion time: **5.17 seconds**
- Local query latency: **18 ms median**
- Retrieval phrase checks: **7 of 8 passed (87.5%)**

The latency measures local query embedding and retrieval; it excludes Gemini response generation and network time. The retrieval score comes from a small manually selected set of questions and is not a general answer-accuracy score. Results vary by machine. See [`docs/LUMORA_BENCHMARK_RESULTS.md`](docs/LUMORA_BENCHMARK_RESULTS.md) and [`backend/benchmarks/benchmark_local_rag.py`](backend/benchmarks/benchmark_local_rag.py) for details and reproduction steps.

## Limitations

- Only PDFs containing selectable text are supported; scanned PDFs need OCR.
- Gemini-generated answers require a valid API key and internet access.
- Retrieval quality depends on document content, question wording, and the selected passages.
- Uploaded PDFs and FAISS files are stored locally and are not included in Git.

## Further reading

- [Project setup notes](PROJECT_SETUP.md)
- [LUMORA project study guide](docs/LUMORA_PROJECT_STUDY_GUIDE.md)
- [Benchmark results and method](docs/LUMORA_BENCHMARK_RESULTS.md)
