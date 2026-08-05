from typing import List, Dict, Any

class DocumentLoader:
    """Loader for PDF and TXT documents"""

    @staticmethod
    def load_txt(file_path: str) -> List[Dict[str, Any]]:
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            content = f.read()
        return [{"page": 1, "text": content}]

    @staticmethod
    def load_pdf(file_path: str) -> List[Dict[str, Any]]:
        pages = []
        try:
            from pypdf import PdfReader
            reader = PdfReader(file_path)
            for i, page in enumerate(reader.pages):
                text = page.extract_text() or ""
                pages.append({"page": i + 1, "text": text})
        except Exception as e:
            # Fallback plain text read if PDF reader fails
            try:
                with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                    content = f.read()
                pages.append({"page": 1, "text": content})
            except Exception:
                raise RuntimeError(f"Could not load PDF document: {str(e)}")
        return pages

    def load(self, file_path: str, file_type: str) -> List[Dict[str, Any]]:
        file_type = file_type.lower()
        if file_type == "pdf" or file_path.endswith(".pdf"):
            return self.load_pdf(file_path)
        elif file_type in ["txt", "text", "faq"] or file_path.endswith(".txt"):
            return self.load_txt(file_path)
        else:
            # Default text read
            return self.load_txt(file_path)
