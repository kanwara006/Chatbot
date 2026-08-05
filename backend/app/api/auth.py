from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.auth import LoginRequest, TokenResponse, AdminUser
from app.services.auth_service import authenticate_admin, get_current_admin
from app.core.security import create_access_token
from app.models.admin import Admin

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/login", response_model=TokenResponse)
def login(request: LoginRequest, db: Session = Depends(get_db)):
    admin = authenticate_admin(db, request.username, request.password)
    token = create_access_token(subject=admin.username)
    return TokenResponse(access_token=token, username=admin.username)

@router.get("/me", response_model=AdminUser)
def get_me(admin: Admin = Depends(get_current_admin)):
    return admin
