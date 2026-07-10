from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from typing import List, Dict, Any
import json

from app.utils.ai_service import generate_quiz
from app.auth.security import get_current_user
from app.models.user import User

router = APIRouter(tags=["Quiz"])

class QuizRequest(BaseModel):
    topic: str
    count: int = 5
    difficulty: str = "medium"
    
@router.post("/generate")
def generate_quiz_endpoint(request: QuizRequest, current_user: User = Depends(get_current_user)):
    """Generates a quiz based on a topic using AI."""
    quiz_json_str = generate_quiz(request.topic, request.count, request.difficulty)
    try:
        quiz_data = json.loads(quiz_json_str)
        return {"quiz": quiz_data}
    except json.JSONDecodeError:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, 
            detail="Failed to generate a valid quiz from AI."
        )
