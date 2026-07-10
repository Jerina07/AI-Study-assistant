from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status
from sqlalchemy.orm import Session
from app.models.note import Note
from app.models.user import User
from app.database.database import get_db
from app.auth.security import get_current_user

router = APIRouter(tags=["Notes"])

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB

@router.post("/upload", summary="Upload a note file")
async def upload_note(
    file: UploadFile = File(...), 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Check file size (Read into memory to check size)
    content_bytes = await file.read()
    if len(content_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="File too large. Maximum size is 10MB"
        )
    
    content_str = ""
    # Simple file handling: read content as text
    if file.filename.lower().endswith(".txt"):
        try:
            content_str = content_bytes.decode("utf-8")
        except Exception:
            raise HTTPException(status_code=400, detail="Could not read text file content (must be valid UTF-8)")
    elif file.filename.lower().endswith(".pdf"):
        try:
            import PyPDF2
            import io
            pdf_reader = PyPDF2.PdfReader(io.BytesIO(content_bytes))
            for page in pdf_reader.pages:
                content_str += page.extract_text() + "\n"
        except ImportError:
            content_str = "[PDF Text Extraction not available - PyPDF2 not installed]"
        except Exception:
            content_str = "[PDF parsing error]"
    else:
        # Fallback for docx or other supported formats (just save metadata for now)
        content_str = f"[{file.filename} uploaded successfully. Text extraction not supported yet.]"

    # Create note record
    note = Note(
        title=file.filename,
        content=content_str,
        file_path=file.filename,
        user_id=current_user.id
    )
    db.add(note)
    db.commit()
    db.refresh(note)
    
    return {
        "id": note.id, 
        "title": note.title,
        "size_bytes": len(content_bytes),
        "message": "File uploaded successfully"
    }

@router.get("/", summary="Get all notes for current user")
def get_notes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    notes = db.query(Note).filter(Note.user_id == current_user.id).order_by(Note.created_at.desc()).all()
    return [{"id": n.id, "title": n.title, "created_at": n.created_at} for n in notes]
