import uuid
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from app.models.document import KnowledgeDocument, KnowledgeChunk
from app.models.conversation import Conversation, Message, MessageSource
from app.rag.document_loader import DocumentLoader
from app.rag.text_cleaner import TextCleaner
from app.rag.text_splitter import TextSplitter
from app.rag.vector_store import vector_store
from app.rag.retriever import retriever
from app.rag.prompt_builder import prompt_builder
from app.rag.llm_service import llm_service

class RAGService:
    """Orchestrates document indexing and question-answering with RAG."""

    def __init__(self):
        self.loader = DocumentLoader()
        self.cleaner = TextCleaner()
        self.splitter = TextSplitter(chunk_size=400, chunk_overlap=50)

    def process_and_index_document(self, db: Session, doc_id: int) -> KnowledgeDocument:
        doc = db.query(KnowledgeDocument).filter(KnowledgeDocument.id == doc_id).first()
        if not doc:
            raise ValueError(f"Document ID {doc_id} not found.")

        try:
            doc.status = "processing"
            db.commit()

            # Remove existing chunks for re-indexing
            vector_store.delete_by_document_id(doc.id)
            db.query(KnowledgeChunk).filter(KnowledgeChunk.document_id == doc.id).delete()
            db.commit()

            # Read text
            if doc.file_path:
                pages = self.loader.load(doc.file_path, doc.document_type)
            elif doc.description:
                pages = [{"page": 1, "text": doc.description}]
            else:
                pages = [{"page": 1, "text": doc.title}]

            # Clean pages
            for page in pages:
                page["text"] = self.cleaner.clean(page["text"])

            # Split into chunks
            chunks_raw = self.splitter.split_pages(pages)

            if not chunks_raw:
                doc.status = "failed"
                db.commit()
                return doc

            chroma_items = []
            db_chunks = []

            for chunk_data in chunks_raw:
                vec_id = f"doc_{doc.id}_chunk_{chunk_data['chunk_index']}_{uuid.uuid4().hex[:6]}"
                
                db_chunk = KnowledgeChunk(
                    document_id=doc.id,
                    chunk_index=chunk_data["chunk_index"],
                    content=chunk_data["content"],
                    page_number=chunk_data["page_number"],
                    vector_id=vec_id
                )
                db_chunks.append(db_chunk)

                chroma_items.append({
                    "vector_id": vec_id,
                    "content": chunk_data["content"],
                    "metadata": {
                        "document_id": doc.id,
                        "chunk_index": chunk_data["chunk_index"],
                        "page_number": chunk_data["page_number"],
                        "title": doc.title,
                        "category": doc.category or "ทั่วไป"
                    }
                })

            db.add_all(db_chunks)
            db.flush()

            # Save to ChromaDB
            vector_store.add_chunks(chroma_items)

            doc.status = "ready"
            db.commit()
            db.refresh(doc)
            return doc

        except Exception as e:
            db.rollback()
            doc.status = "failed"
            db.commit()
            print(f"Error processing document {doc_id}: {e}")
            raise e

    def answer_question(self, db: Session, user_message: str, session_id: str) -> Dict[str, Any]:
        # 1. Fetch or create conversation
        conv = db.query(Conversation).filter(Conversation.session_id == session_id).first()
        if not conv:
            conv = Conversation(session_id=session_id)
            db.add(conv)
            db.commit()
            db.refresh(conv)

        # 2. Save user message
        user_msg = Message(conversation_id=conv.id, role="user", content=user_message)
        db.add(user_msg)
        db.commit()

        # 3. Retrieve relevant chunks
        matches, is_sufficient = retriever.retrieve(user_message)

        sources_payload = []
        if not is_sufficient or not matches:
            answer = prompt_builder.FALLBACK_RESPONSE
        else:
            # Generate response via LLM
            answer = llm_service.generate_response(user_message, matches)
            
            # Map matches to sources payload & DB records
            for match in matches:
                doc_id = match["metadata"].get("document_id")
                doc_title = match["metadata"].get("title", "เอกสารอ้างอิง")
                page_num = match["metadata"].get("page_number", 1)
                cat = match["metadata"].get("category", "ทั่วไป")
                score = match["score"]
                
                # Fetch matching chunk ID if present
                chunk_id = None
                if doc_id:
                    chunk_obj = db.query(KnowledgeChunk).filter(
                        KnowledgeChunk.document_id == doc_id,
                        KnowledgeChunk.page_number == page_num,
                        KnowledgeChunk.content == match["content"]
                    ).first()
                    if chunk_obj:
                        chunk_id = chunk_obj.id

                sources_payload.append({
                    "documentId": doc_id,
                    "documentTitle": doc_title,
                    "pageNumber": page_num,
                    "chunkId": chunk_id,
                    "content": match["content"][:250] + ("..." if len(match["content"]) > 250 else ""),
                    "score": score,
                    "category": cat
                })

        # 4. Save AI assistant message
        ai_msg = Message(conversation_id=conv.id, role="assistant", content=answer)
        db.add(ai_msg)
        db.commit()
        db.refresh(ai_msg)

        # 5. Save message sources to DB
        for src in sources_payload:
            db_source = MessageSource(
                message_id=ai_msg.id,
                document_id=src["documentId"],
                chunk_id=src["chunkId"],
                similarity_score=src["score"]
            )
            db.add(db_source)
        
        db.commit()

        return {
            "answer": answer,
            "messageId": ai_msg.id,
            "sessionId": session_id,
            "sources": sources_payload,
            "created_at": ai_msg.created_at
        }

rag_service = RAGService()
