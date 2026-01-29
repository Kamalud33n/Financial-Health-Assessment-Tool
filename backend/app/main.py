import os
import pandas as pd
import io
import json
import fitz  # PyMuPDF
from typing import List, Optional
from fastapi import FastAPI, UploadFile, File, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from jose import JWTError, jwt

from .services import calculations, ai_service
from .db.session import get_db, engine, Base
from .models.financial import FinancialStatement, User, BusinessProfile
from .core import security

# Initialize database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="SME Financial Pulse API")

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

# --- Dependencies ---

async def get_current_user(db: Session = Depends(get_db), token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, security.SECRET_KEY, algorithms=[security.ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    user = db.query(User).filter(User.id == int(user_id)).first()
    if user is None:
        raise credentials_exception
    return user

# --- Auth Routes ---

@app.post("/auth/register")
async def register(email: str, password: str, full_name: str, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = security.get_password_hash(password)
    new_user = User(email=email, hashed_password=hashed_password, full_name=full_name)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {"status": "success", "user_id": new_user.id}

@app.post("/auth/login")
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not security.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = security.create_access_token(subject=user.id)
    return {"access_token": access_token, "token_type": "bearer"}

# --- Business Routes ---

@app.post("/analyze")
async def analyze_business(
    industry: str, 
    lang: str = "en",
    file: UploadFile = File(...), 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        # 1. Read file content
        content = await file.read()
        file_ext = file.filename.split('.')[-1].lower()
        
        raw_text_summary = ""
        pd_metrics = {}

        if file_ext == 'csv':
            df = pd.read_csv(io.BytesIO(content))
            raw_text_summary = df.head(100).to_string()
            pd_metrics = calculations.calculate_sme_metrics(df.to_dict(orient='list'))
        elif file_ext in ['xlsx', 'xls']:
            df = pd.read_excel(io.BytesIO(content))
            raw_text_summary = df.head(100).to_string()
            pd_metrics = calculations.calculate_sme_metrics(df.to_dict(orient='list'))
        elif file_ext == 'pdf':
            doc = fitz.open(stream=io.BytesIO(content), filetype="pdf")
            text_parts = [doc[i].get_text() for i in range(min(len(doc), 10))]
            raw_text_summary = "\n".join(text_parts)
            pd_metrics = {"status": "extracted_from_pdf"}
        else:
            raise HTTPException(status_code=400, detail="Unsupported file format.")

        # 3. AI Analysis
        report = await ai_service.process_financial_health_report(
            industry=industry,
            raw_text=raw_text_summary[:15000],
            pd_metrics=pd_metrics,
            lang=lang
        )
        
        # 4. Persistence tied to User
        # First, ensure a business profile exists for this user (simplification: one profile per user for now)
        profile = db.query(BusinessProfile).filter(BusinessProfile.owner_id == current_user.id).first()
        if not profile:
            profile = BusinessProfile(name=f"{current_user.full_name}'s Business", industry=industry, owner_id=current_user.id)
            db.add(profile)
            db.commit()
            db.refresh(profile)

        statement_record = FinancialStatement(
            business_id=profile.id,
            raw_data=pd_metrics,
            full_report=report,
            health_score=report.get("overallHealthScore", 0),
            narrative_summary=report.get("summary", "")
        )
        db.add(statement_record)
        db.commit()
        db.refresh(statement_record)
        
        return {"status": "success", "report_id": statement_record.id, "data": report}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/reports")
async def get_user_reports(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(BusinessProfile).filter(BusinessProfile.owner_id == current_user.id).first()
    if not profile:
        return []
    return db.query(FinancialStatement).filter(FinancialStatement.business_id == profile.id).all()

@app.get("/health")
async def health():
    return {"status": "operational", "database": "connected", "auth": "enabled"}
