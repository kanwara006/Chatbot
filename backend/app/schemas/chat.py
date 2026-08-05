from datetime import datetime
from typing import List, Optional
# pyrefly: ignore [missing-import]
from pydantic import BaseModel

class SourceItem(BaseModel):
    documentId: Optional[int] = None
    documentTitle: str
    pageNumber: Optional[int] = 1
    chunkId: Optional[int] = None
    content: str
    score: float
    category: Optional[str] = "ทั่วไป"

class ChatRequest(BaseModel):
    message: str
    sessionId: Optional[str] = None

class ChatResponse(BaseModel):
    answer: str
    messageId: int
    sessionId: str
    sources: List[SourceItem] = []
    created_at: datetime

class MessageDetail(BaseModel):
    id: int
    role: str
    content: str
    created_at: datetime
    sources: List[SourceItem] = []
    userFeedback: Optional[dict] = None

    class Config:
        from_attributes = True

class ConversationResponse(BaseModel):
    id: int
    sessionId: str
    created_at: datetime
    messages: List[MessageDetail] = []


