from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.services.auth_service import get_current_admin
from app.models.admin import Admin
from app.models.conversation import Conversation, Message
from app.schemas.chat import ConversationResponse, MessageDetail, SourceItem
from app.models.feedback import Feedback

router = APIRouter(prefix="/admin", tags=["Admin Conversations"])

@router.get("/conversations", response_model=List[ConversationResponse])
def list_conversations(
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin)
):
    convs = db.query(Conversation).order_by(Conversation.updated_at.desc()).all()
    result = []
    for conv in convs:
        msgs_detail = []
        for msg in conv.messages:
            sources_list = []
            for src in msg.sources:
                sources_list.append(SourceItem(
                    documentId=src.document_id,
                    documentTitle=src.document.title if src.document else "เอกสารอ้างอิง",
                    pageNumber=src.chunk.page_number if src.chunk else 1,
                    chunkId=src.chunk_id,
                    content=src.chunk.content if src.chunk else "",
                    score=src.similarity_score,
                    category=src.document.category if src.document else "ทั่วไป"
                ))

            fb = db.query(Feedback).filter(Feedback.message_id == msg.id).first()
            user_fb = {"rating": fb.rating, "reason": fb.reason, "comment": fb.comment} if fb else None

            msgs_detail.append(MessageDetail(
                id=msg.id,
                role=msg.role,
                content=msg.content,
                created_at=msg.created_at,
                sources=sources_list,
                userFeedback=user_fb
            ))

        result.append(ConversationResponse(
            id=conv.id,
            sessionId=conv.session_id,
            created_at=conv.created_at,
            messages=msgs_detail
        ))
    return result

@router.get("/conversations/{conv_id}", response_model=ConversationResponse)
def get_conversation_detail(
    conv_id: int,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin)
):
    conv = db.query(Conversation).filter(Conversation.id == conv_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="ไม่พบประวัติการสนทนา")

    msgs_detail = []
    for msg in conv.messages:
        sources_list = []
        for src in msg.sources:
            sources_list.append(SourceItem(
                documentId=src.document_id,
                documentTitle=src.document.title if src.document else "เอกสารอ้างอิง",
                pageNumber=src.chunk.page_number if src.chunk else 1,
                chunkId=src.chunk_id,
                content=src.chunk.content if src.chunk else "",
                score=src.similarity_score,
                category=src.document.category if src.document else "ทั่วไป"
            ))

        fb = db.query(Feedback).filter(Feedback.message_id == msg.id).first()
        user_fb = {"rating": fb.rating, "reason": fb.reason, "comment": fb.comment} if fb else None

        msgs_detail.append(MessageDetail(
            id=msg.id,
            role=msg.role,
            content=msg.content,
            created_at=msg.created_at,
            sources=sources_list,
            userFeedback=user_fb
        ))

    return ConversationResponse(
        id=conv.id,
        sessionId=conv.session_id,
        created_at=conv.created_at,
        messages=msgs_detail
    )
