import faiss
import pickle
import numpy as np
import os
import re
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parent
VECTOR_DB_DIR = BASE_DIR / "vector_db"

_TOKEN_PATTERN = re.compile(r"(?u)[a-z][a-z0-9_]*(?:\+\+|#)?")
_STOP_WORDS = {
    "a", "about", "an", "and", "are", "as", "at", "be", "by", "can",
    "do", "does", "for", "from", "give", "has", "have", "how", "i",
    "in", "into", "is", "it", "me", "of", "on", "or", "please",
    "program", "show", "that", "the", "this", "to", "what", "with",
    "write", "you",
}


class VectorStore:

    def __init__(self):
        self.index = None
        self.chunks = []
        self._token_sets = None

    def create_index(self, embeddings, chunks):
        """
        Creates a new FAISS index.

        Use this only when there is no existing
        vector store.
        """

        embeddings = np.asarray(
            embeddings,
            dtype=np.float32
        )

        dimension = embeddings.shape[1]

        self.index = faiss.IndexFlatL2(dimension)

        self.index.add(embeddings)

        self.chunks = list(chunks)
        self._token_sets = None

    def add_documents(self, embeddings, chunks):
        """
        Adds new document chunks to the existing
        FAISS index instead of replacing it.
        """

        embeddings = np.asarray(
            embeddings,
            dtype=np.float32
        )

        # No existing index yet
        if self.index is None:
            self.create_index(
                embeddings,
                chunks
            )
            return

        # Make sure embedding dimensions match
        if embeddings.shape[1] != self.index.d:
            raise ValueError(
                "Embedding dimension does not match "
                "the existing FAISS index."
            )

        # Add new embeddings
        self.index.add(embeddings)

        # Keep old chunks and append new chunks
        self.chunks.extend(chunks)
        self._token_sets = None

    def _get_token_sets(self):
        if self._token_sets is None:
            self._token_sets = [
                set(_TOKEN_PATTERN.findall(chunk.lower()))
                for chunk in self.chunks
            ]
        return self._token_sets

    def _keyword_scores(self, query):
        query_tokens = set(_TOKEN_PATTERN.findall(query.lower())) - _STOP_WORDS
        # A request for a C program can still be answered from a C++ example,
        # while the response prompt makes the language distinction explicit.
        if "c" in query_tokens and ({"code", "program"} & set(_TOKEN_PATTERN.findall(query.lower()))):
            query_tokens.add("c++")
        if not query_tokens:
            return {}

        token_sets = self._get_token_sets()
        document_frequency = {
            token: sum(token in tokens for tokens in token_sets)
            for token in query_tokens
        }
        total_documents = max(len(token_sets), 1)
        weights = {
            token: np.log1p(
                (total_documents - frequency + 0.5) / (frequency + 0.5)
            )
            for token, frequency in document_frequency.items()
        }
        total_weight = sum(weights.values()) or 1.0

        scores = {}
        for position, tokens in enumerate(token_sets):
            matched_weight = sum(
                weight for token, weight in weights.items() if token in tokens
            )
            if matched_weight:
                scores[position] = matched_weight / total_weight
        return scores

    def search(self, query_embedding, k=3, query_text=None):

        if self.index is None:
            return []

        if self.index.ntotal == 0:
            return []

        query_embedding = np.asarray(
            query_embedding,
            dtype=np.float32
        )

        # Retrieve a wider semantic set, then combine it with exact keyword
        # matches. This helps technical terms and code examples survive dense
        # retrieval when a question is phrased differently from the document.
        candidate_count = min(max(k * 8, 40), self.index.ntotal)

        distances, indices = self.index.search(
            query_embedding,
            candidate_count
        )

        semantic_ranks = {
            int(index): rank
            for rank, index in enumerate(indices[0])
            if 0 <= index < len(self.chunks)
        }

        keyword_scores = self._keyword_scores(query_text) if query_text else {}
        keyword_order = sorted(
            (index for index, score in keyword_scores.items() if score >= 0.12),
            key=lambda index: keyword_scores[index],
            reverse=True,
        )[:max(k * 8, 40)]

        candidates = set(semantic_ranks) | set(keyword_order)
        ranked = sorted(
            candidates,
            key=lambda index: (
                (
                    0.45 / (semantic_ranks[index] + 1)
                    if index in semantic_ranks else 0.0
                ) + 0.55 * keyword_scores.get(index, 0.0),
                -index,
            ),
            reverse=True,
        )
        results = []
        seen_chunks = set()
        for index in ranked:
            chunk = self.chunks[index]
            normalized_chunk = " ".join(chunk.casefold().split())
            if normalized_chunk in seen_chunks:
                continue
            seen_chunks.add(normalized_chunk)
            results.append(chunk)
            if len(results) == k:
                break
        return results

    def save(self):

        VECTOR_DB_DIR.mkdir(parents=True, exist_ok=True)

        if self.index is None:
            return

        # Serialize through Python-managed bytes instead of FAISS's filename
        # overload. This avoids SWIG path-type issues on Windows installations.
        index_bytes = faiss.serialize_index(self.index).tobytes()
        (VECTOR_DB_DIR / "index.faiss").write_bytes(index_bytes)

        with open(
            VECTOR_DB_DIR / "chunks.pkl",
            "wb"
        ) as f:

            pickle.dump(
                self.chunks,
                f
            )

    def load(self):

        index_path = VECTOR_DB_DIR / "index.faiss"
        chunks_path = VECTOR_DB_DIR / "chunks.pkl"

        if not os.path.exists(index_path):
            self.index = None
            self.chunks = []
            self._token_sets = None
            return

        if not os.path.exists(chunks_path):
            self.index = None
            self.chunks = []
            self._token_sets = None
            return

        # `faiss.read_index(path)` depends on the FAISS SWIG binding accepting
        # the exact Python path type. Reading bytes with pathlib and calling
        # deserialize_index avoids that overloaded C++ filename interface.
        index_data = np.frombuffer(index_path.read_bytes(), dtype=np.uint8)
        self.index = faiss.deserialize_index(index_data)

        with open(
            chunks_path,
            "rb"
        ) as f:

            self.chunks = pickle.load(f)
        self._token_sets = None

        if self.index.ntotal != len(self.chunks):
            self.index = None
            self.chunks = []
            raise ValueError("Vector index and stored document chunks are inconsistent.")
