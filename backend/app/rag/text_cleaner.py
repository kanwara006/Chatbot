import re

class TextCleaner:
    """Utility for cleaning and normalizing Thai & English text."""

    @staticmethod
    def clean(text: str) -> str:
        if not text:
            return ""
        # Replace multiple spaces / newlines with single space
        text = re.sub(r'[\r\n\t]+', ' ', text)
        text = re.sub(r'\s+', ' ', text)
        # Strip leading/trailing whitespaces
        return text.strip()
