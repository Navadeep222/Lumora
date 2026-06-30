import faiss
import pickle
import numpy as np
import os


class VectorStore:

    def __init__(self):
        self.index = None
        self.chunks = []

    def create_index(self, embeddings, chunks):
        dimension = embeddings.shape[1]

        self.index = faiss.IndexFlatL2(dimension)

        self.index.add(embeddings.astype(np.float32))

        self.chunks = chunks

    def search(self, query_embedding, k=3):
        distances, indices = self.index.search(
            query_embedding.astype(np.float32),
            k
        )

        results = []

        for idx in indices[0]:
            results.append(self.chunks[idx])

        return results

    def save(self):
        os.makedirs("vector_db", exist_ok=True)

        faiss.write_index(
            self.index,
            "vector_db/index.faiss"
        )

        with open("vector_db/chunks.pkl", "wb") as f:
            pickle.dump(self.chunks, f)

    def load(self):
        self.index = faiss.read_index(
            "vector_db/index.faiss"
        )

        with open("vector_db/chunks.pkl", "rb") as f:
            self.chunks = pickle.load(f)