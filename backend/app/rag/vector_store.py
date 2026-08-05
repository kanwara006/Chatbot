import os
from typing import List, Dict, Any, Optional
import chromadb
from chromadb.config import Settings as ChromaSettings
from app.core.config import settings
from app.rag.embedding_service import embedding_service

class VectorStore:
    """ChromaDB vector store wrapper for persisting and searching chunk embeddings."""

    def __init__(self):
        self.chroma_client = chromadb.PersistentClient(
            path=settings.CHROMA_DB_DIR,
            settings=ChromaSettings(allow_reset=True, anonymized_telemetry=False)
        )
        self.collection = self.chroma_client.get_or_create_collection(
            name="student_loan_knowledge",
            metadata={"hnsw:space": "cosine"}
        )

    def add_chunks(self, chunks_data: List[Dict[str, Any]]) -> List[str]:
        """
        chunks_data item structure:
        {
          "vector_id": str,
          "content": str,
          "metadata": {
             "document_id": int,
             "chunk_index": int,
             "page_number": int,
             "title": str,
             "category": str
          }
        }
        """
        if not chunks_data:
            return []

        ids = [item["vector_id"] for item in chunks_data]
        documents = [item["content"] for item in chunks_data]
        metadatas = [item["metadata"] for item in chunks_data]
        embeddings = [embedding_service.get_embedding(item["content"]) for item in chunks_data]

        self.collection.add(
            ids=ids,
            documents=documents,
            embeddings=embeddings,
            metadatas=metadatas
        )
        return ids

    def delete_by_document_id(self, document_id: int):
        try:
            self.collection.delete(where={"document_id": document_id})
        except Exception as e:
            print(f"Error deleting vectors for document {document_id}: {e}")

    def query(self, query_text: str, top_k: int = 4) -> List[Dict[str, Any]]:
        query_embedding = embedding_service.get_embedding(query_text)
        results = self.collection.query(
            query_embeddings=[query_embedding],
            n_results=top_k
        )

        matches = []
        if results and results["ids"] and len(results["ids"][0]) > 0:
            ids = results["ids"][0]
            documents = results["documents"][0]
            metadatas = results["metadatas"][0]
            distances = results["distances"][0] if "distances" in results and results["distances"] else [0.0] * len(ids)

            for i in range(len(ids)):
                # Convert cosine distance to similarity score
                # ChromaDB cosine distance: 0 = identical, 1 = orthogonal, 2 = opposite
                distance = distances[i]
                similarity = max(0.0, 1.0 - (distance / 2.0 if distance > 1 else distance))

                matches.append({
                    "vector_id": ids[i],
                    "content": documents[i],
                    "metadata": metadatas[i],
                    "score": round(similarity, 4)
                })

        # Sort descending by score
        matches.sort(key=lambda x: x["score"], reverse=True)
        return matches

vector_store = VectorStore()
