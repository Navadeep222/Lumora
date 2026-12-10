# LUMORA

> **Security:** This is a local/demo project and is not hardened for public
> hosting. Review [the security notes](docs/SECURITY.md) before deployment.

LUMORA is a document question-answering app. The React frontend uploads PDFs to
a FastAPI backend, which extracts and chunks text, embeds it, stores vectors in
FAISS, and answers questions with Gemini.

For the architecture, data flow, key files, limitations, and learning path, see
the [LUMORA Project Study Guide](docs/LUMORA_PROJECT_STUDY_GUIDE.md).

## Requirements

- Python 3.11 or newer
- Node.js 20.19+ or 22.12+
- A Gemini API key for generated answers

## Start the backend

```powershell
python -m venv backend/venv
backend/venv/Scripts/Activate.ps1
python -m pip install -r backend/requirements.txt
Copy-Item backend/.env.example backend/.env
```

Set `GEMINI_API_KEY` in `backend/.env`, then from the project root run:

```powershell
python -m uvicorn app:app --app-dir backend --reload
```

The API is at `http://127.0.0.1:8000`; interactive docs are at
`http://127.0.0.1:8000/docs`. The embedding model downloads on first startup.

## Start the frontend

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL, upload PDFs, then ask questions in chat. The default API URL
is `http://127.0.0.1:8000`; set `VITE_API_URL` in `frontend/.env` to use another
backend. For deployment, set `CORS_ORIGINS` in `backend/.env` to the frontend
origin.

Uploaded files and the FAISS index are stored under `backend/uploads` and
`backend/vector_db`.
