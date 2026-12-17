import os
from datetime import date
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from . import schemas
from .database import Base, engine, get_db
from .matching import match_skills
from .models import Application, Certificate, Interview, Project, Skill, User
from .security import create_access_token, get_current_user, hash_password, verify_password

Base.metadata.create_all(bind=engine)
app = FastAPI(title="Campus Career Hub API", description="Student career management API.", version="1.0.0")

origins = [origin.strip() for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if origin.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=True,
                   allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
                   allow_headers=["Authorization", "Content-Type"])


def token_response(user: User):
    return {"access_token": create_access_token(user.id), "token_type": "bearer", "user": user}


@app.get("/health")
def health():
    return {"status": "ok", "service": "campus-career-hub-api"}


@app.post("/api/auth/register", response_model=schemas.TokenOut, status_code=201)
def register(payload: schemas.RegisterRequest, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status_code=409, detail="An account with this email already exists")
    user = User(name=payload.name.strip(), email=payload.email, password_hash=hash_password(payload.password))
    db.add(user); db.commit(); db.refresh(user)
    return token_response(user)


@app.post("/api/auth/login", response_model=schemas.TokenOut)
def login(payload: schemas.LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email.strip().lower()).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Email or password is incorrect")
    return token_response(user)


@app.get("/api/auth/me", response_model=schemas.UserOut)
def me(user: User = Depends(get_current_user)):
    return user


def list_items(db: Session, model, user_id: int):
    return db.query(model).filter(model.user_id == user_id).order_by(model.created_at.desc()).all()


def create_item(db: Session, model, payload, user_id: int):
    item = model(**payload.model_dump(), user_id=user_id)
    db.add(item); db.commit(); db.refresh(item)
    return item


def delete_item(db: Session, model, item_id: int, user_id: int):
    item = db.query(model).filter(model.id == item_id, model.user_id == user_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Record not found")
    db.delete(item); db.commit()
    return {"deleted": True}


@app.get("/api/applications", response_model=list[schemas.ApplicationOut])
def get_applications(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return list_items(db, Application, user.id)


@app.post("/api/applications", response_model=schemas.ApplicationOut, status_code=201)
def add_application(payload: schemas.ApplicationCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    data = payload.model_dump()
    if data["applied_on"] is None:
        data["applied_on"] = date.today()
    item = Application(**data, user_id=user.id)
    db.add(item); db.commit(); db.refresh(item)
    return item


@app.patch("/api/applications/{item_id}", response_model=schemas.ApplicationOut)
def update_application(item_id: int, payload: schemas.ApplicationUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    item = db.query(Application).filter(Application.id == item_id, Application.user_id == user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Application not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(item, key, value)
    db.commit(); db.refresh(item)
    return item


@app.delete("/api/applications/{item_id}")
def remove_application(item_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return delete_item(db, Application, item_id, user.id)


@app.get("/api/skills", response_model=list[schemas.SkillOut])
def get_skills(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return list_items(db, Skill, user.id)


@app.post("/api/skills", response_model=schemas.SkillOut, status_code=201)
def add_skill(payload: schemas.SkillCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return create_item(db, Skill, payload, user.id)


@app.delete("/api/skills/{item_id}")
def remove_skill(item_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return delete_item(db, Skill, item_id, user.id)


@app.get("/api/certificates", response_model=list[schemas.CertificateOut])
def get_certificates(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return list_items(db, Certificate, user.id)


@app.post("/api/certificates", response_model=schemas.CertificateOut, status_code=201)
def add_certificate(payload: schemas.CertificateCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return create_item(db, Certificate, payload, user.id)


@app.delete("/api/certificates/{item_id}")
def remove_certificate(item_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return delete_item(db, Certificate, item_id, user.id)


@app.get("/api/interviews", response_model=list[schemas.InterviewOut])
def get_interviews(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return list_items(db, Interview, user.id)


@app.post("/api/interviews", response_model=schemas.InterviewOut, status_code=201)
def add_interview(payload: schemas.InterviewCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return create_item(db, Interview, payload, user.id)


@app.delete("/api/interviews/{item_id}")
def remove_interview(item_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return delete_item(db, Interview, item_id, user.id)


@app.get("/api/projects", response_model=list[schemas.ProjectOut])
def get_projects(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return list_items(db, Project, user.id)


@app.post("/api/projects", response_model=schemas.ProjectOut, status_code=201)
def add_project(payload: schemas.ProjectCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return create_item(db, Project, payload, user.id)


@app.delete("/api/projects/{item_id}")
def remove_project(item_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return delete_item(db, Project, item_id, user.id)


@app.post("/api/match", response_model=schemas.JobMatchOut)
def match_job(payload: schemas.JobMatchRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    skills = [item.name for item in db.query(Skill).filter(Skill.user_id == user.id).all()]
    return match_skills(payload.job_description, skills)
