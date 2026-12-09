from embeddings import generate_embeddings
from vector_store import VectorStore
from llm import generate_answer


class RAG:

    def __init__(self):
        self.store = VectorStore()
        self.store.load()

    def ask(self, question, is_first_message=False):
        query_embedding = generate_embeddings([question])

        chunks = self.store.search(
            query_embedding,
            k=6,
            query_text=question,
        )

        context = "\n\n".join(chunks)

        answer = generate_answer(
            question,
            context,
            is_first_message=is_first_message,
        )

        return answer
