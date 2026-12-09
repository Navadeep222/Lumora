# LUMORA Project Study Guide

This guide explains how LUMORA works, how to run it locally, where to find each part of the code, and what to improve next. It describes the current repository as a local development project, not a production-ready service.

## 1. What LUMORA does

LUMORA is a document question-answering application. A user uploads PDF files, and the backend extracts their text, splits it into small passages, converts those passages into vectors, and stores them in FAISS. When the user asks a question, LUMORA finds relevant passages and sends them to Gemini to draft an answer grounded in the uploaded material.

This pattern is called **retrieval-augmented generation (RAG)**:

1. **Retrieve** useful text from the indexed documents.
2. **Augment** the question with that text as context.
3. **Generate** an answer using the language model.

The model is instructed to use the supplied context and say when the documents do not contain an answer. Retrieval quality matters: the model cannot reliably answer from a passage that was not retrieved.

## 2. System overview

```mermaid
flowchart LR
    U[Browser user] --> F[React and TypeScript frontend]
    F -->|POST /upload| A[FastAPI backend]
    A --> P[PyMuPDF text extraction]
    P --> C[Text chunks]
    C --> E[Sentence Transformers embeddings]
    E --> V[FAISS index and saved chunks]
    F -->|POST /chat| A
    A --> R[Hybrid semantic and keyword retrieval]
    V --> R
    R --> G[Gemini API]
    G --> A
    A --> F
```

## 3. What happens when a PDF is uploaded

The upload endpoint in [backend/app.py](../backend/app.py) performs these steps:

1. Accepts PDF files up to 50 MB and rejects other file types.
2. Saves each file under `backend/uploads` with a generated ID in its filename, so a client-supplied path is not used as a disk path.
3. Extracts selectable text with PyMuPDF in [backend/pdf_parser.py](../backend/pdf_parser.py).
4. Rejects password-protected PDFs and PDFs with no selectable text. OCR for scanned pages is not currently implemented.
5. Splits extracted text into chunks of about 500 characters with 100 characters of overlap in [backend/text_chunker.py](../backend/text_chunker.py). Overlap helps keep a sentence or code example together when it crosses a chunk boundary.
6. Creates one vector per chunk with the `all-MiniLM-L6-v2` Sentence Transformers model in [backend/embeddings.py](../backend/embeddings.py).
7. Adds the vectors and text to the saved FAISS store through [backend/vector_store.py](../backend/vector_store.py).

The index and its matching chunk list are saved as `backend/vector_db/index.faiss` and `backend/vector_db/chunks.pkl`. The store is cumulative: uploading a second PDF adds its chunks to the existing index instead of replacing the first PDF.

## 4. What happens when the user asks a question

The frontend sends the question to `POST /chat` through [frontend/src/services/chat.ts](../frontend/src/services/chat.ts). The backend request and RAG flow are in [backend/app.py](../backend/app.py) and [backend/rag.py](../backend/rag.py):

1. The backend embeds the question with the same embedding model used for the documents.
2. FAISS returns a wider set of semantic candidates.
3. The vector store also scores chunks for exact query terms. It combines semantic rank and keyword relevance, then removes exact duplicate chunks and returns up to six passages.
4. The selected passages are provided to [backend/llm.py](../backend/llm.py), which calls Gemini using `GEMINI_API_KEY` and the default model `gemini-3.5-flash-lite`.
5. The answer is returned to the frontend and rendered as Markdown. Fenced code blocks are normalized and syntax-highlighted by [frontend/src/components/chat/Message.tsx](../frontend/src/components/chat/Message.tsx).

The chat UI sends a first-reply flag so the assistant can greet the user once per conversation. It asks the model to include a code listing only when the user explicitly requests code, a program, or an example.

## 5. Main project files

| File or folder | Responsibility |
| --- | --- |
| [backend/app.py](../backend/app.py) | FastAPI setup, CORS, PDF upload endpoint, chat endpoint |
| [backend/pdf_parser.py](../backend/pdf_parser.py) | Extracts text from PDFs with PyMuPDF |
| [backend/text_chunker.py](../backend/text_chunker.py) | Splits text into overlapping passages |
| [backend/embeddings.py](../backend/embeddings.py) | Loads the local Sentence Transformers model and embeds text |
| [backend/vector_store.py](../backend/vector_store.py) | FAISS creation, persistence, semantic search, keyword ranking, deduplication |
| [backend/rag.py](../backend/rag.py) | Connects question embedding, retrieval, context assembly, and answer generation |
| [backend/llm.py](../backend/llm.py) | Builds the grounded-answer prompt and calls Gemini |
| [backend/uploads/](../backend/uploads/) | Local uploaded PDFs; ignored by Git |
| [backend/vector_db/](../backend/vector_db/) | Local index and chunk storage; ignored by Git |
| [frontend/src/App.tsx](../frontend/src/App.tsx) | React routes and page loading |
| [frontend/src/components/chat/ChatLayout.tsx](../frontend/src/components/chat/ChatLayout.tsx) | Chat conversations, upload interaction, and first-reply state |
| [frontend/src/components/chat/Message.tsx](../frontend/src/components/chat/Message.tsx) | Displays assistant Markdown, tables, and highlighted code |
| [frontend/src/services/](../frontend/src/services/) | Frontend HTTP clients for upload and chat |
| [PROJECT_SETUP.md](../PROJECT_SETUP.md) | Short local setup instructions |

## 6. Run LUMORA on Windows

Use two PowerShell terminals from the project folder.

### Backend

```powershell
cd D:\DocMind
py -0p
python -m venv backend\venv
backend\venv\Scripts\Activate.ps1
python -m pip install -r backend\requirements.txt
if (!(Test-Path backend\.env)) { Copy-Item backend\.env.example backend\.env }
```

Open `backend\.env` and replace the placeholder `GEMINI_API_KEY` with your own key. Keep that file private; it is excluded from Git. Then start the API from the repository root:

```powershell
python -m uvicorn app:app --app-dir backend --reload
```

The API is available at `http://127.0.0.1:8000`; the interactive API page is `http://127.0.0.1:8000/docs`. The embedding model may need to download the first time it runs.

If `python -m venv` fails while copying Python's `venvlauncher.exe`, inspect the installed interpreters printed by `py -0p` and create the environment with one of those explicit versions, for example `py -3.13 -m venv backend\venv` if Python 3.13 is listed. If a previous attempt left a partial `backend\venv`, check that it contains no files you need before removing that environment and retrying.

### Frontend

In a second terminal:

```powershell
cd D:\DocMind\frontend
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`. The API URL defaults to `http://127.0.0.1:8000`. To use another backend, set `VITE_API_URL` in `frontend/.env`. If the frontend runs on another origin, include that origin in `CORS_ORIGINS` in `backend/.env`.

## 7. Configuration and important endpoints

| Setting or endpoint | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Required for generated chat answers; set only in `backend/.env` |
| `GEMINI_MODEL` | Optional model override; defaults to `gemini-3.5-flash-lite` |
| `CORS_ORIGINS` | Comma-separated browser origins allowed to call the API |
| `VITE_API_URL` | Optional frontend override for the backend base URL |
| `GET /` | Basic API welcome response |
| `POST /upload` | Upload and index one PDF (`multipart/form-data`, field `file`) |
| `POST /chat` | Ask a question (`{"question": "..."}`); the frontend also sends an internal first-reply flag |

Example chat request:

```json
{
  "question": "What are the five types of inheritance?"
}
```

## 8. How to study and change the code

Follow the data path in this order:

1. Read `backend/app.py` to understand the HTTP endpoints.
2. Follow `/upload` into `pdf_parser.py`, `text_chunker.py`, `embeddings.py`, and `vector_store.py`.
3. Follow `/chat` into `rag.py`, then `vector_store.py` and `llm.py`.
4. Read `frontend/src/services/upload.ts` and `frontend/src/services/chat.ts` to see the API payloads.
5. Read `frontend/src/components/chat/ChatLayout.tsx` for chat state, then `Message.tsx` for answer rendering.

Useful questions to explore while learning:

- What changes if the chunk size or overlap is increased?
- How would you store the source filename and page number alongside every chunk?
- How could the UI show which PDF supports each answer?
- How could you delete one PDF and remove only its vectors?
- How could OCR support scanned documents?
- How should conversations be persisted between page reloads?

## 9. Current limits to understand before extending the project

- **Scanned PDFs:** The parser extracts embedded/selectable text only. Image-only scans need OCR before indexing.
- **Shared local index:** All uploaded PDFs are currently put into one local FAISS index. The index does not isolate documents by user or conversation.
- **No source citations:** Chunks are stored as text without source filename or page metadata, so answers cannot reliably cite a file and page.
- **Local chat state:** Chat history is held in frontend memory. Refreshing the page clears the current in-memory conversations.
- **Authentication is a UI surface:** Login and signup screens are present, but the current backend does not implement account authentication or private user workspaces.
- **No document deletion workflow:** Uploaded PDFs and vectors remain in local storage. Removing a PDF file by itself would not remove its vectors from FAISS.
- **External model call:** The selected passages are sent to Gemini to generate an answer. Do not upload material to this local prototype unless that use is acceptable for your data.

These are good areas to address before using the app for multiple people or deploying it publicly.

## 10. Troubleshooting

| Symptom | What to check |
| --- | --- |
| Frontend cannot reach the API | Start Uvicorn from the project root, verify port 8000, and check `VITE_API_URL` and `CORS_ORIGINS` |
| PDF upload says no selectable text | The file is probably scanned; OCR is not implemented yet |
| Gemini returns 404 for `gemini-2.5-flash` | Restart the backend after pulling changes; the default is now `gemini-3.5-flash-lite`. Check for an old `GEMINI_MODEL` override in the environment |
| Code appears as literal backticks | Pull the latest frontend, restart Vite, and refresh the page. The chat now moves a same-line opening fence onto a new line before Markdown parsing |
| Answers miss a technical section | The hybrid retriever uses both vector similarity and exact terms. Check whether the relevant text was extracted and appears in the stored chunks |
| A previous upload is still searchable | Uploads and vectors persist locally under `backend/uploads` and `backend/vector_db` |

## 11. Build checks

From `frontend`, run `npm run build` to type-check and produce the production bundle; run `npm run lint` to check frontend source style. The backend dependencies are listed in `backend/requirements.txt`. Gemini responses require a valid API key and network access, so local code checks alone do not prove the remote model call will succeed.
