from typing import List, Dict, Any, Tuple
from app.core.config import settings
from app.rag.vector_store import vector_store

class Retriever:
    """Retriever for querying relevant chunks from VectorStore with score thresholds."""

    def __init__(self, threshold: float = None, top_k: int = None):
        self.threshold = threshold or settings.SIMILARITY_THRESHOLD
        self.top_k = top_k or settings.TOP_K

    def retrieve(self, query: str) -> Tuple[List[Dict[str, Any]], bool]:
        """
        Returns (matches, is_sufficient)
        If top score < threshold, is_sufficient will be False.
        """
        matches = vector_store.query(query_text=query, top_k=self.top_k)
        
        if not matches:
            return [], False

        top_score = matches[0]["score"]
        if top_score < self.threshold:
            return matches, False

        # Filter out matches below threshold
        valid_matches = [m for m in matches if m["score"] >= self.threshold]
        return valid_matches, True

retriever = Retriever()
