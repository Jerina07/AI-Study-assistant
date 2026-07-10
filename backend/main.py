from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
import os

from app.database.database import Base, engine
import app.models

from app.auth.router import router as auth_router
from app.routes.notes import router as notes_router
from app.routes.chat import router as chat_router
from app.routes.quiz import router as quiz_router
from app.routes.summaries import router as summaries_router

Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Ensure all validation errors return JSON (not HTML) ──────────────────────
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = exc.errors()
    # Flatten to a single readable message
    msg = "; ".join(
        f"{' > '.join(str(loc) for loc in err['loc'])}: {err['msg']}"
        for err in errors
    )
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"detail": msg or "Validation error"},
    )

app.include_router(auth_router, prefix="/api/v1/auth", tags=["Authentication"])
app.include_router(notes_router, prefix="/api/v1/notes", tags=["Notes"])
app.include_router(chat_router, prefix="/api/v1/chat", tags=["Chat"])
app.include_router(quiz_router, prefix="/api/v1/quiz", tags=["Quiz"])
app.include_router(summaries_router, prefix="/api/v1/summaries", tags=["Summaries"])

frontend_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend")
app.mount("/", StaticFiles(directory=frontend_dir, html=True), name="frontend")
