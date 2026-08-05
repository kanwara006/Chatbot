import os
import requests
from typing import List, Dict, Any
from app.core.config import settings
from app.rag.prompt_builder import prompt_builder

class LLMService:
    """Service to handle calls to OpenAI, Gemini, or local Mock AI generator."""

    def __init__(self):
        self.provider = settings.LLM_PROVIDER.lower()

    def generate_response(self, query: str, context_chunks: List[Dict[str, Any]]) -> str:
        if not context_chunks:
            return prompt_builder.FALLBACK_RESPONSE

        prompt = prompt_builder.build_prompt(query, context_chunks)

        if self.provider == "openai" and settings.OPENAI_API_KEY:
            try:
                return self._call_openai(prompt)
            except Exception as e:
                print(f"OpenAI API Call Failed ({e}), falling back to Mock AI Mode.")
                return self._mock_ai_generate(query, context_chunks)
        elif self.provider == "gemini" and settings.GEMINI_API_KEY:
            try:
                return self._call_gemini(prompt)
            except Exception as e:
                print(f"Gemini API Call Failed ({e}), falling back to Mock AI Mode.")
                return self._mock_ai_generate(query, context_chunks)
        else:
            # Default Mock AI Mode / Local Demo Mode
            return self._mock_ai_generate(query, context_chunks)

    def _call_openai(self, prompt: str) -> str:
        headers = {
            "Authorization": f"Bearer {settings.OPENAI_API_KEY}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": settings.LLM_MODEL or "gpt-3.5-turbo",
            "messages": [
                {"role": "system", "content": prompt_builder.SYSTEM_PROMPT},
                {"role": "user", "content": prompt}
            ],
            "temperature": 0.2
        }
        res = requests.post("https://api.openai.com/v1/chat/completions", json=payload, headers=headers, timeout=20)
        res.raise_for_status()
        data = res.json()
        return data["choices"][0]["message"]["content"].strip()

    def _call_gemini(self, prompt: str) -> str:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key={settings.GEMINI_API_KEY}"
        payload = {
            "contents": [{
                "parts": [{"text": f"{prompt_builder.SYSTEM_PROMPT}\n\n{prompt}"}]
            }]
        }
        res = requests.post(url, json=payload, timeout=20)
        res.raise_for_status()
        data = res.json()
        return data["candidates"][0]["content"]["parts"][0]["text"].strip()

    def _mock_ai_generate(self, query: str, context_chunks: List[Dict[str, Any]]) -> str:
        """
        Mock AI Mode / Local Demo Mode:
        Synthesizes a clean, well-formatted response using the retrieved text chunks.
        """
        combined_text = "\n".join([chunk.get("content", "") for chunk in context_chunks])
        
        if not combined_text.strip():
            return prompt_builder.FALLBACK_RESPONSE

        # Extract relevant key points or clean up paragraphs
        paragraphs = [p.strip() for p in combined_text.split('\n') if p.strip()]
        
        # Build coherent response
        answer_parts = []
        for p in paragraphs[:3]:
            # Clean up headers if any
            clean_p = p.replace("คำถาม:", "").replace("คำตอบ:", "").strip()
            if clean_p and clean_p not in answer_parts:
                answer_parts.append(clean_p)

        if not answer_parts:
            return prompt_builder.FALLBACK_RESPONSE

        final_answer = "จากการตรวจสอบข้อมูลในฐานความรู้ กยศ. มีรายละเอียดดังนี้ครับ:\n\n"
        final_answer += "\n\n".join(answer_parts)
        return final_answer

llm_service = LLMService()
