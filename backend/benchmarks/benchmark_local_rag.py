"""Small reproducible local benchmark for LUMORA's PDF retrieval pipeline.

Run from the repository root with:
    python backend/benchmarks/benchmark_local_rag.py

The benchmark uses two PDFs already in backend/uploads, stores its temporary
FAISS index outside the repository, and never calls the Gemini API.
"""

from __future__ import annotations

import statistics
import sys
import tempfile
import time
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
BACKEND = ROOT / "backend"
sys.path.insert(0, str(BACKEND))

from embeddings import generate_embeddings  # noqa: E402
from pdf_parser import extract_text_from_pdf  # noqa: E402
from text_chunker import chunk_text  # noqa: E402
import vector_store  # noqa: E402
from vector_store import VectorStore  # noqa: E402


DOCUMENTS = [
    BACKEND / "uploads" / "PSTOOP_Inheritance.pdf",
    BACKEND / "uploads" / "Queues.pdf",
]

# Each query passes when every expected phrase occurs somewhere in the top six
# retrieved chunks. This is a small, manually curated retrieval hit-rate proxy,
# not a measure of generated-answer correctness.
QUERIES = [
    ("What are the five types of inheritance?", ("single inheritance", "multiple inheritance", "multilevel inheritance", "hierarchical inheritance", "hybrid inheritance")),
    ("What is the purpose of inheritance?", ("reuse something that already exists", "derived class")),
    ("What is a constructor in a derived class?", ("constructor", "derived class")),
    ("Explain constructor and destructor behavior in a derived class.", ("constructor", "destructor", "derived class")),
    ("How are member functions overridden or overloaded?", ("same signature", "different signature")),
    ("Which operations does the queue program provide?", ("enqueue", "dequeue", "display")),
    ("What is the queue's maximum size and initial front value?", ("max 5", "front=-1")),
    ("What does the queue program display when it is empty?", ("queue is empty",)),
]


def main() -> None:
    for path in DOCUMENTS:
        if not path.is_file():
            raise SystemExit(f"Required local benchmark PDF not found: {path}")

    previous_db_dir = vector_store.VECTOR_DB_DIR
    extraction_rows = []
    all_chunks = []
    try:
        with tempfile.TemporaryDirectory(prefix="lumora_benchmark_") as temp_dir:
            vector_store.VECTOR_DB_DIR = Path(temp_dir) / "vector_db"
            store = VectorStore()

            for path in DOCUMENTS:
                started = time.perf_counter()
                extracted = extract_text_from_pdf(path)
                chunks = chunk_text(extracted)
                embedded = generate_embeddings(chunks)
                store.add_documents(embedded, chunks)
                store.save()
                elapsed_ms = (time.perf_counter() - started) * 1000
                extraction_rows.append((path.name, len(extracted), len(chunks), elapsed_ms))
                all_chunks.extend(chunks)

            # Load the saved index to ensure retrieval is measured against the
            # same persisted representation used by the application.
            loaded = VectorStore()
            loaded.load()

            # Warm up model/runtime; omit the warm-up from latency figures.
            warm_embedding = generate_embeddings(["warm up query"])
            loaded.search(warm_embedding, k=6, query_text="warm up query")

            latencies_ms = []
            passed = 0
            details = []
            for question, expected_phrases in QUERIES:
                started = time.perf_counter()
                query_embedding = generate_embeddings([question])
                contexts = loaded.search(query_embedding, k=6, query_text=question)
                elapsed_ms = (time.perf_counter() - started) * 1000
                latencies_ms.append(elapsed_ms)
                retrieved = "\n".join(contexts).casefold()
                missing = [phrase for phrase in expected_phrases if phrase.casefold() not in retrieved]
                passed += not missing
                details.append((question, len(contexts), elapsed_ms, missing))

            print("LUMORA LOCAL RETRIEVAL BENCHMARK")
            print(f"Corpus: {len(DOCUMENTS)} PDFs, {sum(row[1] for row in extraction_rows):,} extracted characters, {len(all_chunks)} chunks")
            print(f"Persisted FAISS vectors: {loaded.index.ntotal}")
            for filename, characters, chunks, elapsed_ms in extraction_rows:
                print(f"INGEST {filename}: {characters:,} chars, {chunks} chunks, {elapsed_ms:.1f} ms")
            print(f"INGEST TOTAL: {sum(row[3] for row in extraction_rows):.1f} ms")
            print(f"RETRIEVAL: {passed}/{len(QUERIES)} queries passed top-6 phrase check ({passed / len(QUERIES) * 100:.1f}%)")
            print(f"QUERY LATENCY (embedding + local hybrid retrieval; Gemini excluded): median {statistics.median(latencies_ms):.1f} ms; mean {statistics.mean(latencies_ms):.1f} ms; max {max(latencies_ms):.1f} ms")
            for question, result_count, elapsed_ms, missing in details:
                status = "PASS" if not missing else "MISS: " + ", ".join(missing)
                print(f"  {status} | {elapsed_ms:.1f} ms | {question}")
    finally:
        vector_store.VECTOR_DB_DIR = previous_db_dir


if __name__ == "__main__":
    main()
