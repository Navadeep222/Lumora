from embeddings import generate_embeddings
from vector_store import VectorStore

# Sample chunks
chunks = [
    "Machine Learning is a subset of Artificial Intelligence.",
    "Python is a programming language.",
    "Neural Networks are used in Deep Learning.",
    "SQL is used to manage relational databases."
]

# Generate embeddings
embeddings = generate_embeddings(chunks)

# Create vector store
store = VectorStore()
store.create_index(embeddings, chunks)
store.save()
# User query
query = "What is Machine Learning?"

# Convert query into embedding
query_embedding = generate_embeddings([query])

# Search
results = store.search(query_embedding, k=2)

print("Search Results:")
for i, result in enumerate(results, 1):
    print(f"{i}. {result}")