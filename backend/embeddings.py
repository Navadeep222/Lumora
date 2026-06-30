import os
from sentence_transformers import SentenceTransformer

CACHE_FOLDER = os.path.join(os.path.dirname(__file__), "hf_cache")

model = SentenceTransformer(
    "all-MiniLM-L6-v2",
    cache_folder=CACHE_FOLDER
)


def generate_embeddings(chunks):
    return model.encode(
        chunks,
        convert_to_numpy=True
    )