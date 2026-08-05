from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel

class KnowledgeChunkSchema(BaseModel):
    id: int
    document_id: int
    chunk_index: int
    content: str
    page_number: Optional[int] = 1
    vector_id: str
    created_at: datetime

    class Config:
        from_attributes = True

class KnowledgeDocumentSchema(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    document_type: str
    file_name: Optional[str] = None
    file_path: Optional[str] = None
    source_url: Optional[str] = None
    category: str
    published_year: Optional[int] = None
    status: str
    is_published: bool
    created_at: datetime
    updated_at: datetime
    chunk_count: int = 0

    class Config:
        from_attributes = True

class DocumentDetailSchema(KnowledgeDocumentSchema):
    chunks: List[KnowledgeChunkSchema] = []

class CreateFAQRequest(BaseModel):
    question: str
    answer: str
    category: str = "ทั่วไป"
    source_url: Optional[str] = "คู่มือผู้กู้ยืม กยศ. ม.สงขลานครินทร์"
    published_year: Optional[int] = 2567

class CreateTextRequest(BaseModel):
    title: str
    content: str
    category: str = "ทั่วไป"
    source_url: Optional[str] = "ประกาศ ม.สงขลานครินทร์"
    published_year: Optional[int] = 2567
