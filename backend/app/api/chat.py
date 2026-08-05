import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.chat import ChatRequest, ChatResponse, ConversationResponse, MessageDetail, SourceItem
from app.models.conversation import Conversation, Message
from app.models.feedback import Feedback
from app.rag.rag_service import rag_service

router = APIRouter(tags=["Chatbot"])

@router.post("/chat", response_model=ChatResponse)
def post_chat(request: ChatRequest, db: Session = Depends(get_db)):
    if not request.message or not request.message.strip():
        raise HTTPException(status_code=400, detail="กรุณาระบุข้อความคำถาม")

    session_id = request.sessionId or str(uuid.uuid4())
    result = rag_service.answer_question(db, request.message.strip(), session_id)
    return ChatResponse(**result)

@router.post("/conversations/new")
def create_new_conversation(db: Session = Depends(get_db)):
    new_session_id = str(uuid.uuid4())
    conv = Conversation(session_id=new_session_id)
    db.add(conv)
    db.commit()
    db.refresh(conv)
    return {"sessionId": new_session_id, "created_at": conv.created_at}

@router.get("/conversations/{session_id}", response_model=ConversationResponse)
def get_conversation_by_session(session_id: str, db: Session = Depends(get_db)):
    conv = db.query(Conversation).filter(Conversation.session_id == session_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="ไม่พบประวัติการสนทนา")

    messages_data = []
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

        feedback_data = None
        fb = db.query(Feedback).filter(Feedback.message_id == msg.id).first()
        if fb:
            feedback_data = {
                "rating": fb.rating,
                "reason": fb.reason,
                "comment": fb.comment
            }

        messages_data.append(MessageDetail(
            id=msg.id,
            role=msg.role,
            content=msg.content,
            created_at=msg.created_at,
            sources=sources_list,
            userFeedback=feedback_data
        ))

    return ConversationResponse(
        id=conv.id,
        sessionId=conv.session_id,
        created_at=conv.created_at,
        messages=messages_data
    )
