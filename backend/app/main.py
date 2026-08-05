from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from app.core.config import settings
from app.database.session import engine, SessionLocal
from app.database.base import Base
from app.core.security import get_password_hash

# Import ALL models so SQLAlchemy registers them before create_all()
from app.models.admin import Admin
from app.models.document import KnowledgeDocument, KnowledgeChunk
from app.models.conversation import Conversation, Message, MessageSource
from app.models.feedback import Feedback

# Import routers
from app.api.auth import router as auth_router
from app.api.chat import router as chat_router
from app.api.documents import router as documents_router
from app.api.dashboard import router as dashboard_router
from app.api.conversations import router as conversations_router
from app.api.feedback import router as feedback_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Create database tables & seed default admin
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        admin = db.query(Admin).filter(Admin.username == "admin").first()
        if not admin:
            hashed_pwd = get_password_hash("admin123")
            default_admin = Admin(username="admin", password_hash=hashed_pwd)
            db.add(default_admin)
            db.commit()
            print("✓ Created default admin user: admin / admin123")
    except Exception as e:
        print(f"Error seeding default admin user: {e}")
        db.rollback()
    finally:
        db.close()
    yield
    # Shutdown: (nothing to clean up)


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="ระบบ AI Chatbot กองทุนเงินให้กู้ยืมเพื่อการศึกษา (กยศ.) กรณีศึกษา มหาวิทยาลัยสงขลานครินทร์ วิทยาเขตสุราษฎร์ธานี",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploaded files statically
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Include Routers
app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(chat_router, prefix=settings.API_V1_STR)
app.include_router(documents_router, prefix=settings.API_V1_STR)
app.include_router(dashboard_router, prefix=settings.API_V1_STR)
app.include_router(conversations_router, prefix=settings.API_V1_STR)
app.include_router(feedback_router, prefix=settings.API_V1_STR)


@app.get("/")
def root():
    return {
        "message": "ยินดีต้อนรับสู่ระบบ API กยศ. ม.สงขลานครินทร์ วิทยาเขตสุราษฎร์ธานี",
        "docs": "/docs",
        "status": "online"
    }

