import faiss
import pickle
import numpy as np
import os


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

        os.makedirs(
            "vector_db",
            exist_ok=True
        )

        if self.index is None:
            return

        faiss.write_index(
            self.index,
            "vector_db/index.faiss"
        )

        with open(
            "vector_db/chunks.pkl",
            "wb"
        ) as f:

            pickle.dump(
                self.chunks,
                f
            )

    def load(self):

        index_path = "vector_db/index.faiss"
        chunks_path = "vector_db/chunks.pkl"

        if not os.path.exists(index_path):
            self.index = None
            self.chunks = []
            return

        if not os.path.exists(chunks_path):
            self.index = None
            self.chunks = []
            return

        self.index = faiss.read_index(
            index_path
        )

        with open(
            chunks_path,
            "rb"
        ) as f:

            self.chunks = pickle.load(f)