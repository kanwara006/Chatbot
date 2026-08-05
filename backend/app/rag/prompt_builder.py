from typing import List, Dict, Any

class PromptBuilder:
    """Prompt Builder for RAG System."""

    FALLBACK_RESPONSE = (
        "ไม่พบข้อมูลที่เพียงพอในฐานความรู้ กรุณาติดต่อเจ้าหน้าที่ กยศ. "
        "หรือเจ้าหน้าที่ของสถานศึกษาเพื่อสอบถามข้อมูลเพิ่มเติม"
    )

    SYSTEM_PROMPT = (
        "คุณคือผู้ช่วยตอบคำถามเกี่ยวกับกองทุนเงินให้กู้ยืมเพื่อการศึกษา หรือ กยศ. "
        "ประจำมหาวิทยาลัยสงขลานครินทร์ วิทยาเขตสุราษฎร์ธานี\n\n"
        "ให้ตอบคำถามโดยใช้เฉพาะข้อมูล Context ที่ให้มาเท่านั้น\n"
        "ห้ามสร้างข้อมูลเพิ่มเติมเอง\n"
        "ห้ามคาดเดาข้อมูล\n"
        "หากข้อมูลไม่เพียงพอ ให้ตอบว่าไม่พบข้อมูลที่เพียงพอในฐานความรู้\n"
        "ตอบเป็นภาษาไทยที่สุภาพ เข้าใจง่าย และกระชับ"
    )

    @staticmethod
    def build_prompt(query: str, context_chunks: List[Dict[str, Any]]) -> str:
        formatted_context = ""
        for idx, chunk in enumerate(context_chunks, 1):
            title = chunk.get("metadata", {}).get("title", "เอกสารอ้างอิง")
            page = chunk.get("metadata", {}).get("page_number", 1)
            content = chunk.get("content", "")
            formatted_context += f"--- เอกสารที่ {idx}: {title} (หน้า {page}) ---\n{content}\n\n"

        prompt = f"""Context:
{formatted_context.strip()}

คำถาม:
{query}"""
        return prompt

prompt_builder = PromptBuilder()
