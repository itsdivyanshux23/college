from datetime import date, datetime
from pydantic import BaseModel, ConfigDict, Field, field_validator


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=8, max_length=128)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        value = value.strip().lower()
        if "@" not in value or "." not in value.rsplit("@", 1)[-1]:
            raise ValueError("Enter a valid email address")
        return value


class LoginRequest(BaseModel):
    email: str
    password: str


class UserOut(ORMModel):
    id: int
    name: str
    email: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class ApplicationCreate(BaseModel):
    company: str = Field(min_length=1, max_length=140)
    role: str = Field(min_length=1, max_length=160)
    location: str = Field(default="", max_length=160)
    status: str = Field(default="Applied", max_length=40)
    applied_on: date | None = None
    job_url: str = Field(default="", max_length=500)
    notes: str = Field(default="", max_length=5000)


class ApplicationUpdate(BaseModel):
    company: str | None = Field(default=None, max_length=140)
    role: str | None = Field(default=None, max_length=160)
    location: str | None = Field(default=None, max_length=160)
    status: str | None = Field(default=None, max_length=40)
    applied_on: date | None = None
    job_url: str | None = Field(default=None, max_length=500)
    notes: str | None = Field(default=None, max_length=5000)


class ApplicationOut(ORMModel):
    id: int
    company: str
    role: str
    location: str
    status: str
    applied_on: date | None
    job_url: str
    notes: str
    created_at: datetime


class SkillCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    category: str = Field(default="Technical", max_length=80)
    proficiency: float = Field(default=3, ge=1, le=5)


class SkillOut(ORMModel):
    id: int
    name: str
    category: str
    proficiency: float


class CertificateCreate(BaseModel):
    title: str = Field(min_length=1, max_length=180)
    issuer: str = Field(default="", max_length=140)
    issued_on: date | None = None
    credential_url: str = Field(default="", max_length=500)


class CertificateOut(ORMModel):
    id: int
    title: str
    issuer: str
    issued_on: date | None
    credential_url: str


class InterviewCreate(BaseModel):
    company: str = Field(min_length=1, max_length=140)
    role: str = Field(min_length=1, max_length=160)
    scheduled_at: datetime
    mode: str = Field(default="Online", max_length=40)
    status: str = Field(default="Scheduled", max_length=40)
    notes: str = Field(default="", max_length=3000)


class InterviewOut(ORMModel):
    id: int
    company: str
    role: str
    scheduled_at: datetime
    mode: str
    status: str
    notes: str


class ProjectCreate(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    description: str = Field(default="", max_length=4000)
    tech_stack: list[str] = Field(default_factory=list, max_length=20)
    github_url: str = Field(default="", max_length=500)
    live_url: str = Field(default="", max_length=500)


class ProjectOut(ORMModel):
    id: int
    name: str
    description: str
    tech_stack: list[str]
    github_url: str
    live_url: str


class JobMatchRequest(BaseModel):
    job_description: str = Field(min_length=20, max_length=12000)


class JobMatchOut(BaseModel):
    score: int
    matched: list[str]
    missing: list[str]
    message: str
