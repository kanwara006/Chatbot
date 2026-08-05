from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.services.auth_service import get_current_admin
from app.models.admin import Admin
from app.models.document import KnowledgeDocument, KnowledgeChunk
from app.models.conversation import Conversation, Message
from app.models.feedback import Feedback
from app.schemas.dashboard import DashboardStats, RecentQuestionSchema
from app.schemas.document import KnowledgeDocumentSchema

router = APIRouter(prefix="/admin", tags=["Admin Dashboard"])

@router.get("/dashboard", response_model=DashboardStats)
def get_dashboard_stats(
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin)
):
    total_docs = db.query(KnowledgeDocument).count()
    total_chunks = db.query(KnowledgeChunk).count()
    total_questions = db.query(Message).filter(Message.role == "user").count()
    total_feedbacks = db.query(Feedback).count()
    total_likes = db.query(Feedback).filter(Feedback.rating == "like").count()
    total_dislikes = db.query(Feedback).filter(Feedback.rating == "dislike").count()

    # Recent documents
    recent_docs_query = db.query(KnowledgeDocument).order_by(KnowledgeDocument.created_at.desc()).limit(5).all()
    recent_docs = []
    for d in recent_docs_query:
        ds = KnowledgeDocumentSchema.model_validate(d)
        ds = ds.model_copy(update={"chunk_count": len(d.chunks)})
        recent_docs.append(ds)

    # Recent user questions with AI answers
    user_msgs = db.query(Message).filter(Message.role == "user").order_by(Message.created_at.desc()).limit(5).all()
    recent_questions = []
    for u_msg in user_msgs:
        # Find corresponding assistant message in conversation
        ai_msg = db.query(Message).filter(
            Message.conversation_id == u_msg.conversation_id,
            Message.role == "assistant",
            Message.id > u_msg.id
        ).order_by(Message.id.asc()).first()

        sources_count = len(ai_msg.sources) if ai_msg else 0
        answer_text = ai_msg.content if ai_msg else "-"

        recent_questions.append(RecentQuestionSchema(
            id=u_msg.id,
            session_id=u_msg.conversation.session_id if u_msg.conversation else "",
            question=u_msg.content,
            answer=answer_text,
            created_at=u_msg.created_at,
            sources_count=sources_count
        ))

    return DashboardStats(
        total_documents=total_docs,
        total_chunks=total_chunks,
        total_questions=total_questions,
        total_feedbacks=total_feedbacks,
        total_likes=total_likes,
        total_dislikes=total_dislikes,
        recent_documents=recent_docs,
        recent_questions=recent_questions
    )
