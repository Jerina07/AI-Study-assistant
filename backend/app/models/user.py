from datetime import datetime, timezone

from sqlalchemy import Boolean, Column, DateTime, Integer, String
from sqlalchemy.orm import relationship

from app.database.database import Base



class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    email = Column(String, unique=True, index=True, nullable=False)

    full_name = Column(String, nullable=False)

    hashed_password = Column(String, nullable=False)

    is_active = Column(Boolean, default=True)

    is_superuser = Column(Boolean, default=False)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc)
    )

    # Relationships
    subjects = relationship(
        "Subject",
        back_populates="user",
        cascade="all, delete-orphan"
    )

    documents = relationship(
        "Document",
        back_populates="user",
        cascade="all, delete-orphan"
    )

    study_plans = relationship(
        "StudyPlan",
        back_populates="user",
        cascade="all, delete-orphan"
    )

    progress = relationship(
        "Progress",
        back_populates="user",
        cascade="all, delete-orphan"
    )

    notes = relationship(
        "Note",
        back_populates="user",
        cascade="all, delete-orphan"
    )

    chat_history = relationship(
        "ChatHistory",
        back_populates="user",
        cascade="all, delete-orphan"
    )

    summaries = relationship(
        "Summary",
        back_populates="user",
        cascade="all, delete-orphan"
    )

    quizzes = relationship(
        "Quiz",
        back_populates="user",
        cascade="all, delete-orphan"
    )

    flashcards = relationship(
        "Flashcard",
        back_populates="user",
        cascade="all, delete-orphan"
    )