import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "ระบบ AI Chatbot กยศ. ม.สงขลานครินทร์ วิทยาเขตสุราษฎร์ธานี"
    API_V1_STR: str = "/api"
    SECRET_KEY: str = "psu-surat-student-loan-rag-chatbot-super-secret-key"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 43200
    
    DATABASE_URL: str = "sqlite:///./student_loan.db"
    CHROMA_DB_DIR: str = "./chroma_data"
    UPLOAD_DIR: str = "./uploads"
    
    LLM_PROVIDER: str = "mock" # 'mock', 'openai', 'gemini'
    OPENAI_API_KEY: str = ""
    GEMINI_API_KEY: str = ""
    LLM_MODEL: str = "gpt-3.5-turbo"
    
    SIMILARITY_THRESHOLD: float = 0.35
    TOP_K: int = 4
    CHUNK_SIZE: int = 400
    CHUNK_OVERLAP: int = 50

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()

os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(settings.CHROMA_DB_DIR, exist_ok=True)
