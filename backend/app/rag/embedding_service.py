import math
import re
from typing import List

class EmbeddingService:
    """
    Embedding service supporting lightweight local vectorization (TF-IDF / N-Gram)
    or SentenceTransformers / OpenAI embeddings if configured.
    """

    def __init__(self):
        self.vector_dim = 128

    def _hash_ngram(self, token: str, dim: int = 128) -> int:
        h = 0
        for char in token:
            h = (h * 31 + ord(char)) % dim
        return h

    def get_embedding(self, text: str) -> List[float]:
        """
        Generate a normalized 128-dimensional embedding vector for Thai/English text.
        Works 100% offline without requiring large model downloads.
        """
        if not text:
            return [0.0] * self.vector_dim

        vec = [0.0] * self.vector_dim
        
        # Tokenize by words & 2-char / 3-char n-grams for Thai support
        clean_text = text.lower().strip()
        tokens = re.findall(r'\w+', clean_text)
        
        # Add character n-grams
        for i in range(len(clean_text) - 2):
            tokens.append(clean_text[i:i+3])

        for token in tokens:
            idx = self._hash_ngram(token, self.vector_dim)
            vec[idx] += 1.0

        # L2 Normalize
        norm = math.sqrt(sum(val * val for val in vec))
        if norm > 0:
            vec = [val / norm for val in vec]

        return vec

    def get_embeddings(self, texts: List[str]) -> List[List[float]]:
        return [self.get_embedding(t) for t in texts]

embedding_service = EmbeddingService()
