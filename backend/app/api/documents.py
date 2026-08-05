import os
import shutil
import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.services.auth_service import get_current_admin
from app.models.admin import Admin
from app.models.document import KnowledgeDocument
from app.schemas.document import (
    KnowledgeDocumentSchema, DocumentDetailSchema, CreateFAQRequest, CreateTextRequest
)
from app.rag.rag_service import rag_service
from app.rag.vector_store import vector_store
from app.core.config import settings

router = APIRouter(prefix="/documents", tags=["Knowledge Base"])

@router.get("", response_model=List[KnowledgeDocumentSchema])
def list_documents(
    category: Optional[str] = None,
    doc_status: Optional[str] = None,
    query: Optional[str] = None,
    db: Session = Depends(get_db)
):
    q = db.query(KnowledgeDocument)
    if category and category != "ทั้งหมด":
        q = q.filter(KnowledgeDocument.category == category)
    if doc_status and doc_status != "ทั้งหมด":
        q = q.filter(KnowledgeDocument.status == doc_status)
    if query:
        q = q.filter(KnowledgeDocument.title.icontains(query))
    
    docs = q.order_by(KnowledgeDocument.created_at.desc()).all()

    result = []
    for d in docs:
        d_schema = KnowledgeDocumentSchema.model_validate(d)
        d_schema = d_schema.model_copy(update={"chunk_count": len(d.chunks)})
        result.append(d_schema)
    return result

@router.get("/{doc_id}", response_model=DocumentDetailSchema)
def get_document(doc_id: int, db: Session = Depends(get_db)):
    doc = db.query(KnowledgeDocument).filter(KnowledgeDocument.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="ไม่พบเอกสารที่ระบุ")
    
    res = DocumentDetailSchema.model_validate(doc)
    res = res.model_copy(update={"chunk_count": len(doc.chunks)})
    return res

@router.post("/upload", response_model=KnowledgeDocumentSchema)
def upload_document(
    file: UploadFile = File(...),
    title: str = Form(...),
    description: Optional[str] = Form(None),
    category: str = Form("ทั่วไป"),
    published_year: Optional[int] = Form(2567),
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin)
):
    allowed_exts = [".pdf", ".txt"]
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in allowed_exts:
        raise HTTPException(status_code=400, detail="รองรับเฉพาะไฟล์ PDF และ TXT เท่านั้น")

    filename = f"{uuid.uuid4().hex}_{file.filename}"
    file_path = os.path.join(settings.UPLOAD_DIR, filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    doc_type = "pdf" if ext == ".pdf" else "txt"

    doc = KnowledgeDocument(
        title=title,
        description=description,
        document_type=doc_type,
        file_name=file.filename,
        file_path=file_path,
        category=category,
        published_year=published_year,
        status="pending",
        is_published=True
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    # Process and index RAG
    rag_service.process_and_index_document(db, doc.id)
    db.refresh(doc)

    res = KnowledgeDocumentSchema.model_validate(doc)
    res = res.model_copy(update={"chunk_count": len(doc.chunks)})
    return res

@router.post("/faq", response_model=KnowledgeDocumentSchema)
def create_faq(
    req: CreateFAQRequest,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin)
):
    content = f"คำถาม: {req.question}\nคำตอบ: {req.answer}"
    doc = KnowledgeDocument(
        title=f"FAQ: {req.question}",
        description=content,
        document_type="faq",
        source_url=req.source_url,
        category=req.category,
        published_year=req.published_year,
        status="pending",
        is_published=True
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    rag_service.process_and_index_document(db, doc.id)
    db.refresh(doc)

    res = KnowledgeDocumentSchema.model_validate(doc)
    res = res.model_copy(update={"chunk_count": len(doc.chunks)})
    return res

@router.post("/text", response_model=KnowledgeDocumentSchema)
def create_text(
    req: CreateTextRequest,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin)
):
    doc = KnowledgeDocument(
        title=req.title,
        description=req.content,
        document_type="text",
        source_url=req.source_url,
        category=req.category,
        published_year=req.published_year,
        status="pending",
        is_published=True
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    rag_service.process_and_index_document(db, doc.id)
    db.refresh(doc)

    res = KnowledgeDocumentSchema.model_validate(doc)
    res = res.model_copy(update={"chunk_count": len(doc.chunks)})
    return res

@router.post("/{doc_id}/process", response_model=KnowledgeDocumentSchema)
def reprocess_document(
    doc_id: int,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin)
):
    doc = db.query(KnowledgeDocument).filter(KnowledgeDocument.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="ไม่พบเอกสาร")
    
    rag_service.process_and_index_document(db, doc.id)
    db.refresh(doc)

    res = KnowledgeDocumentSchema.model_validate(doc)
    res = res.model_copy(update={"chunk_count": len(doc.chunks)})
    return res

@router.delete("/{doc_id}")
def delete_document(
    doc_id: int,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin)
):
    doc = db.query(KnowledgeDocument).filter(KnowledgeDocument.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="ไม่พบเอกสาร")

    # Delete file if exists
    if doc.file_path and os.path.exists(doc.file_path):
        try:
            os.remove(doc.file_path)
        except Exception:
            pass

    # Delete vectors in ChromaDB
    vector_store.delete_by_document_id(doc.id)

    db.delete(doc)
    db.commit()
    return {"message": "ลบเอกสารเรียบร้อยแล้ว"}
