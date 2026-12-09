import faiss
import pickle
import numpy as np
import os
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parent
VECTOR_DB_DIR = BASE_DIR / "vector_db"


class VectorStore:

    def __init__(self):
        self.index = None
        self.chunks = []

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

    def search(self, query_embedding, k=3):

        if self.index is None:
            return []

        if self.index.ntotal == 0:
            return []

        query_embedding = np.asarray(
            query_embedding,
            dtype=np.float32
        )

        # Don't request more results than
        # actually exist in the index.
        k = min(k, self.index.ntotal)

        distances, indices = self.index.search(
            query_embedding,
            k
        )

        results = []

        for idx in indices[0]:

            if idx < 0:
                continue

            if idx < len(self.chunks):
                results.append(
                    self.chunks[idx]
                )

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
            return

        if not os.path.exists(chunks_path):
            self.index = None
            self.chunks = []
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

        if self.index.ntotal != len(self.chunks):
            self.index = None
            self.chunks = []
            raise ValueError("Vector index and stored document chunks are inconsistent.")
