from typing import List, Dict, Any

class TextSplitter:
    """Split text into smaller chunk segments with overlap."""

    def __init__(self, chunk_size: int = 400, chunk_overlap: int = 50):
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap

    def split_pages(self, pages: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        chunks = []
        chunk_index = 0

        for page_data in pages:
            page_num = page_data.get("page", 1)
            text = page_data.get("text", "")
            if not text:
                continue

            # Split text by periods, newlines, or sentence delimiters
            i = 0
            text_len = len(text)

            while i < text_len:
                end = i + self.chunk_size
                chunk_text = text[i:end]
                
                # Try to break at natural boundary if not end of string
                if end < text_len:
                    last_space = chunk_text.rfind(' ')
                    last_newline = chunk_text.rfind('\n')
                    break_point = max(last_space, last_newline)
                    if break_point > self.chunk_size // 2:
                        chunk_text = chunk_text[:break_point]
                        end = i + break_point

                chunk_text_str = chunk_text.strip()
                if chunk_text_str:
                    chunks.append({
                        "chunk_index": chunk_index,
                        "content": chunk_text_str,
                        "page_number": page_num
                    })
                    chunk_index += 1

                i += (len(chunk_text) - self.chunk_overlap) if len(chunk_text) > self.chunk_overlap else self.chunk_size

        return chunks
