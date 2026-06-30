from embeddings import generate_embeddings

chunks = [
    "Machine Learning is a subset of Artificial Intelligence.",
    "Deep Learning uses neural networks."
]

vectors = generate_embeddings(chunks)

print("Number of vectors:", len(vectors))
print("Dimensions:", vectors.shape)
print("First 5 values of first vector:")
print(vectors[0][:5])