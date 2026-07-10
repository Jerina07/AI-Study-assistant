from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from typing import List
from sqlalchemy.orm import Session

from app.models.summary import Summary
from app.models.user import User
from app.database.database import get_db
from app.auth.security import get_current_user
import google.generativeai as genai
import os

router = APIRouter(tags=["Summaries"])

class SummaryRequest(BaseModel):
    topic: str

class SummaryResponse(BaseModel):
    id: int
    title: str
    content: str
    subject: str = "Unassigned"
    created_at: str

@router.post("/generate", response_model=SummaryResponse)
def generate_summary_endpoint(request: SummaryRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Generates a summary based on a topic using AI."""
    api_key = os.getenv("GEMINI_API_KEY", "")
    content = ""
    title = f"Summary: {request.topic}"
    
    if not api_key:
        content = f"**Mock AI Summary**: This is a mock summary for '{request.topic}'. Since no GEMINI_API_KEY is configured, the AI backend cannot generate a real summary. Please configure the API key."
    else:
        try:
            genai.configure(api_key=api_key)
            model = genai.GenerativeModel('gemini-1.5-pro')
            prompt = f"Generate a comprehensive, structured study summary about '{request.topic}'. Include key concepts, definitions, and an overview. Format nicely with markdown."
            response = model.generate_content(prompt)
            content = response.text
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Failed to generate summary: {str(e)}")

    summary = Summary(
        user_id=current_user.id,
        title=title,
        content=content
    )
    db.add(summary)
    db.commit()
    db.refresh(summary)

    return SummaryResponse(
        id=summary.id,
        title=summary.title,
        content=summary.content,
        created_at=str(summary.created_at)
    )

@router.get("/", response_model=List[SummaryResponse])
def get_summaries(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Get all summaries for the current user."""
    summaries = db.query(Summary).filter(Summary.user_id == current_user.id).order_by(Summary.created_at.desc()).all()
    return [
        SummaryResponse(
            id=s.id,
            title=s.title or "Untitled Summary",
            content=s.content,
            created_at=str(s.created_at)
        ) for s in summaries
    ]

@router.delete("/{summary_id}")
def delete_summary(summary_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Delete a summary."""
    summary = db.query(Summary).filter(Summary.id == summary_id, Summary.user_id == current_user.id).first()
    if not summary:
        raise HTTPException(status_code=404, detail="Summary not found")
    db.delete(summary)
    db.commit()
    return {"status": "success"}
