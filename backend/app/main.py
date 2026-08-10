from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.config import settings
from app.database import db

from app.routers.auth import router as auth_router
from app.routers.media import router as media_router
from app.routers.books import router as books_router
from app.routers.messages import router as messages_router
from app.routers.portfolio import router as portfolio_router
from app.routers.projects import router as project_router


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0"
)

# ---------------------------------------
# CORS Configuration
# ---------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:8080",
        "http://localhost:8080",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------
# Static Files
# ---------------------------------------
UPLOAD_DIR = Path(__file__).resolve().parent.parent / "uploads"
app.mount(
    "/uploads",
        StaticFiles(directory=str(UPLOAD_DIR)),
    name="uploads",
)

# ---------------------------------------
# API Routers
# ---------------------------------------
app.include_router(auth_router)
app.include_router(project_router)
app.include_router(portfolio_router)
app.include_router(messages_router)
app.include_router(media_router)
app.include_router(books_router)

# ---------------------------------------
# Root Endpoint
# ---------------------------------------
@app.get("/")
async def root():
    return {
        "message": "Portfolio API Running"
    }


# ---------------------------------------
# Health Check
# ---------------------------------------
@app.get("/health")
async def health():
    await db.command("ping")

    return {
        "status": "connected",
        "database": settings.DATABASE_NAME
    }