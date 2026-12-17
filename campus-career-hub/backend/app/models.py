from datetime import datetime
from sqlalchemy import Column, Date, DateTime, Float, ForeignKey, Integer, String, Text, JSON
from .database import Base


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)


class Application(Base):
    __tablename__ = "applications"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    company = Column(String(140), nullable=False)
    role = Column(String(160), nullable=False)
    location = Column(String(160), default="")
    status = Column(String(40), default="Applied", nullable=False)
    applied_on = Column(Date, nullable=True)
    job_url = Column(String(500), default="")
    notes = Column(Text, default="")
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)


class Skill(Base):
    __tablename__ = "skills"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    name = Column(String(100), nullable=False)
    category = Column(String(80), default="Technical")
    proficiency = Column(Float, default=3, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)


class Certificate(Base):
    __tablename__ = "certificates"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    title = Column(String(180), nullable=False)
    issuer = Column(String(140), default="")
    issued_on = Column(Date, nullable=True)
    credential_url = Column(String(500), default="")
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)


class Interview(Base):
    __tablename__ = "interviews"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    company = Column(String(140), nullable=False)
    role = Column(String(160), nullable=False)
    scheduled_at = Column(DateTime, nullable=False)
    mode = Column(String(40), default="Online")
    status = Column(String(40), default="Scheduled")
    notes = Column(Text, default="")
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)


class Project(Base):
    __tablename__ = "projects"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    name = Column(String(160), nullable=False)
    description = Column(Text, default="")
    tech_stack = Column(JSON, default=list)
    github_url = Column(String(500), default="")
    live_url = Column(String(500), default="")
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
