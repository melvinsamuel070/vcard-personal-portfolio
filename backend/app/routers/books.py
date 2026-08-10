import os
import shutil
import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from bson import ObjectId

from app.database import db
from app.models.book import Book
from app.dependencies import get_current_admin


router = APIRouter(
    prefix="/books",
    tags=["Books"]
)


# ==========================================
# Upload Configuration
# ==========================================

UPLOAD_DIR = Path(__file__).resolve().parent.parent.parent / "uploads"

COVER_DIR = UPLOAD_DIR / "books" / "covers"
BOOK_FILE_DIR = UPLOAD_DIR / "books" / "files"
ALLOWED_COVER_EXTENSIONS = {
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
}

ALLOWED_BOOK_EXTENSIONS = {
    ".pdf",
    ".epub",
}


def safe_filename(filename: str) -> str:
    extension = os.path.splitext(filename)[1].lower()

    return f"{uuid.uuid4().hex}{extension}"


# ==========================================
# Create Book
# ==========================================

@router.post("/")
async def create_book(
    book: Book,
    admin=Depends(get_current_admin)
):

    data = book.model_dump()

    result = await db.books.insert_one(data)

    data["_id"] = str(result.inserted_id)

    return data


# ==========================================
# Get All Books
# Public
# ==========================================

@router.get("/")
async def get_books():

    books = []

    async for book in db.books.find():

        book["_id"] = str(book["_id"])

        books.append(book)

    return books


# ==========================================
# Get Single Book
# Public
# ==========================================

@router.get("/{book_id}")
async def get_book(book_id: str):

    if not ObjectId.is_valid(book_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid book ID"
        )

    book = await db.books.find_one(
        {"_id": ObjectId(book_id)}
    )

    if not book:
        raise HTTPException(
            status_code=404,
            detail="Book not found"
        )

    book["_id"] = str(book["_id"])

    return book


# ==========================================
# Upload Book Cover
# Admin Only
# ==========================================

@router.post("/upload-cover")
async def upload_book_cover(
    file: UploadFile = File(...),
    admin=Depends(get_current_admin)
):

    extension = os.path.splitext(
        file.filename or ""
    )[1].lower()

    if extension not in ALLOWED_COVER_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Invalid cover image format. Use JPG, JPEG, PNG or WEBP."
        )

    os.makedirs(
        COVER_DIR,
        exist_ok=True
    )

    filename = safe_filename(file.filename)

    file_path = os.path.join(
        COVER_DIR,
        filename
    )

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(
            file.file,
            buffer
        )

    return {
        "message": "Book cover uploaded successfully",
        "filename": filename,
        "url": f"/uploads/books/covers/{filename}"
    }


# ==========================================
# Upload Book File
# Admin Only
# ==========================================

@router.post("/upload-file")
async def upload_book_file(
    file: UploadFile = File(...),
    admin=Depends(get_current_admin)
):

    extension = os.path.splitext(
        file.filename or ""
    )[1].lower()

    if extension not in ALLOWED_BOOK_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Invalid book file format. Use PDF or ePub."
        )

    os.makedirs(
        BOOK_FILE_DIR,
        exist_ok=True
    )

    filename = safe_filename(file.filename)

    file_path = os.path.join(
        BOOK_FILE_DIR,
        filename
    )

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(
            file.file,
            buffer
        )

    return {
        "message": "Book file uploaded successfully",
        "filename": filename,
        "url": f"/uploads/books/files/{filename}"
    }


# ==========================================
# Update Book
# Admin Only
# ==========================================

@router.put("/{book_id}")
async def update_book(
    book_id: str,
    book: Book,
    admin=Depends(get_current_admin)
):

    if not ObjectId.is_valid(book_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid book ID"
        )

    result = await db.books.update_one(
        {"_id": ObjectId(book_id)},
        {
            "$set": book.model_dump()
        }
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Book not found"
        )

    return {
        "message": "Book updated successfully"
    }


# ==========================================
# Delete Book
# Admin Only
# ==========================================

@router.delete("/{book_id}")
async def delete_book(
    book_id: str,
    admin=Depends(get_current_admin)
):

    if not ObjectId.is_valid(book_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid book ID"
        )

    result = await db.books.delete_one(
        {"_id": ObjectId(book_id)}
    )

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Book not found"
        )

    return {
        "message": "Book deleted successfully"
    }
