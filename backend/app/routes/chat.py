from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import List, Dict, Any, Optional

from app.utils.ai_service import generate_chat_response
from app.auth.security import get_current_user
from app.models.user import User

router = APIRouter(tags=["Chat"])

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    prompt: str
    history: Optional[List[ChatMessage]] = None
    
class ChatResponse(BaseModel):
    response: str

@router.post("/", response_model=ChatResponse)
def chat_endpoint(request: ChatRequest, current_user: User = Depends(get_current_user)):
    """Handles chat messages and responds using AI."""
    history_dicts = [{"role": msg.role, "content": msg.content} for msg in request.history] if request.history else []
    ai_response_text = generate_chat_response(request.prompt, history=history_dicts)
    return ChatResponse(response=ai_response_text)
