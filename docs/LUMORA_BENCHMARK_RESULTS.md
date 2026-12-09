# LUMORA local benchmark results

**Measured:** 9 December 2026

**Purpose:** provide a small, repeatable baseline for the local PDF ingestion and retrieval pipeline.

## Result

| Measure | Result |
| --- | ---: |
| Documents indexed | 2 PDFs (56 pages total) |
| Extracted text / chunks | 26,796 characters / 80 chunks |
| End-to-end local ingestion | 5.17 seconds |
| Retrieval phrase checks | 7 of 8 passed (87.5%) |
| Local query latency | 18.0 ms median; 18.3 ms mean; 20.9 ms maximum |

The PDFs were `PSTOOP_Inheritance.pdf` (52 pages, 70 chunks) and `Queues.pdf` (4 pages, 10 chunks). Ingestion timing includes text extraction, chunking, embedding, and saving the temporary FAISS index. It excludes model startup and Gemini generation.

Query latency includes encoding each query with `all-MiniLM-L6-v2` and searching the local hybrid FAISS/keyword index. The model was warmed before measurement. It excludes Gemini/API latency and answer generation. The reported values are from one run on the project machine, using Python 3.13.7 and CPU inference (CUDA unavailable); timing will vary by hardware and system load.

## Retrieval quality method

Eight manually selected questions covered inheritance types and purpose, derived-class constructors and destructors, member function override/overload, and queue operations and state. For each question, the check searched the top six returned chunks and passed only when all of that question's preselected expected phrases appeared in the combined retrieved text. This is a small phrase-retrieval hit rate, not a general benchmark and not a score for generated answer correctness.

Seven questions passed. The miss was “What is the purpose of inheritance?”; the expected phrase was “reuse something that already exists.” This is a useful retrieval case to include in future tuning and regression checks.

## Reproduce

From the repository root, with the backend dependencies installed:

```powershell
.\backend\venv\Scripts\python.exe backend\benchmarks\benchmark_local_rag.py
```

The script reads the two PDFs from the ignored local `backend/uploads` directory, creates its FAISS files under a temporary directory, restores the configured vector-store path when it finishes, and does not call Gemini. The source PDFs and generated index are not included in this report or Git.

## Resume wording

> Built LUMORA, a PDF question-answering RAG assistant; indexed 2 PDFs (56 pages, 80 chunks) in 5.17 s and achieved 7/8 top-6 retrieval phrase checks (87.5%), with 18 ms median local retrieval latency in a CPU benchmark.

For accuracy, describe the latency as **local retrieval latency**; it does not include Gemini response time. Describe 87.5% as a result on this small, manually curated 8-question check, not as general model accuracy.
