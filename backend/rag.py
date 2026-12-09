from embeddings import generate_embeddings
from vector_store import VectorStore
from llm import generate_answer


class RAG:

    def __init__(self):
        self.store = VectorStore()
        self.store.load()

    # def ask(self, question):
        # query_embedding = generate_embeddings([question])

        # chunks = self.store.search(query_embedding, k=3)

        # context = "\n\n".join(chunks)

        # answer = generate_answer(question, context)

        # return answer

    def ask(self, question):
        query_embedding = generate_embeddings([question])

        chunks = self.store.search(query_embedding, k=3)

        print("\n========== RAG DEBUG ==========")
        print("QUESTION:", question)

        for i, chunk in enumerate(chunks):
            print(f"\n--- CHUNK {i + 1} ---")
            print(chunk[:1000])

        print("\n===============================\n")

        context = "\n\n".join(chunks)

        answer = generate_answer(question, context)

        return answer
