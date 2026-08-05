from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.services.auth_service import get_current_admin
from app.models.admin import Admin
from app.models.feedback import Feedback
from app.models.conversation import Message
from app.schemas.feedback import FeedbackCreate, FeedbackResponse
from app.schemas.chat import SourceItem

router = APIRouter(tags=["Feedback"])

@router.post("/feedback", response_model=FeedbackResponse)
def submit_feedback(req: FeedbackCreate, db: Session = Depends(get_db)):
    msg = db.query(Message).filter(Message.id == req.message_id).first()
    if not msg:
        raise HTTPException(status_code=404, detail="ไม่พบข้อความตอบกลับที่ระบุ")

    # Check if feedback already exists for this message
    existing = db.query(Feedback).filter(Feedback.message_id == req.message_id).first()
    if existing:
        existing.rating = req.rating
        existing.reason = req.reason
        existing.comment = req.comment
        db.commit()
        db.refresh(existing)
        fb_obj = existing
    else:
        fb_obj = Feedback(
            message_id=req.message_id,
            rating=req.rating,
            reason=req.reason,
            comment=req.comment
        )
        db.add(fb_obj)
        db.commit()
        db.refresh(fb_obj)

    return FeedbackResponse(
        id=fb_obj.id,
        message_id=fb_obj.message_id,
        rating=fb_obj.rating,
        reason=fb_obj.reason,
        comment=fb_obj.comment,
        created_at=fb_obj.created_at
    )

@router.get("/admin/feedback", response_model=List[FeedbackResponse])
def get_admin_feedbacks(
    rating: Optional[str] = None,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin)
):
    q = db.query(Feedback)
    if rating and rating != "ทั้งหมด":
        q = q.filter(Feedback.rating == rating)
    
    feedbacks = q.order_by(Feedback.created_at.desc()).all()
    results = []

    for fb in feedbacks:
        ai_msg = fb.message
        question_text = "-"
        if ai_msg and ai_msg.conversation:
            # Find preceding user message
            user_msg = db.query(Message).filter(
                Message.conversation_id == ai_msg.conversation_id,
                Message.role == "user",
                Message.id < ai_msg.id
            ).order_by(Message.id.desc()).first()
            if user_msg:
                question_text = user_msg.content

        sources_list = []
        if ai_msg:
            for src in ai_msg.sources:
                sources_list.append(SourceItem(
                    documentId=src.document_id,
                    documentTitle=src.document.title if src.document else "เอกสารอ้างอิง",
                    pageNumber=src.chunk.page_number if src.chunk else 1,
                    chunkId=src.chunk_id,
                    content=src.chunk.content if src.chunk else "",
                    score=src.similarity_score,
                    category=src.document.category if src.document else "ทั่วไป"
                ))

        results.append(FeedbackResponse(
            id=fb.id,
            message_id=fb.message_id,
            rating=fb.rating,
            reason=fb.reason,
            comment=fb.comment,
            created_at=fb.created_at,
            question=question_text,
            answer=ai_msg.content if ai_msg else "-",
            sources=sources_list
        ))

    return results
