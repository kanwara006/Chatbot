from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel
from app.schemas.document import KnowledgeDocumentSchema

class RecentQuestionSchema(BaseModel):
    id: int
    session_id: str
    question: str
    answer: str
    created_at: datetime
    sources_count: int = 0

class DashboardStats(BaseModel):
    total_documents: int
    total_chunks: int
    total_questions: int
    total_feedbacks: int
    total_likes: int
    total_dislikes: int
    recent_documents: List[KnowledgeDocumentSchema] = []
    recent_questions: List[RecentQuestionSchema] = []
