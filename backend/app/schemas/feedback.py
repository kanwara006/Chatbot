from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel
from app.schemas.chat import SourceItem

class FeedbackCreate(BaseModel):
    message_id: int
    rating: str # 'like' or 'dislike'
    reason: Optional[str] = None
    comment: Optional[str] = None

class FeedbackResponse(BaseModel):
    id: int
    message_id: int
    rating: str
    reason: Optional[str] = None
    comment: Optional[str] = None
    created_at: datetime
    question: Optional[str] = None
    answer: Optional[str] = None
    sources: List[SourceItem] = []

    class Config:
        from_attributes = True
