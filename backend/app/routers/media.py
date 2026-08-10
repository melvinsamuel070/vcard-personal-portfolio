from datetime import datetime
import os
import shutil
import uuid

from bson import ObjectId
from fastapi import APIRouter, UploadFile, File, Form

from app.database import db

router = APIRouter(tags=["Media"])

BASE_UPLOAD = "uploads"


@router.post("/media/upload")
async def upload_file(
    folder: str = Form(...),
    file: UploadFile = File(...)
):
    # Create upload folder if it doesn't exist
    target = os.path.join(BASE_UPLOAD, folder)
    os.makedirs(target, exist_ok=True)

    # Ensure a file was selected
    if not file.filename:
        return {
            "error": "No file selected."
        }

    # Generate a unique filename
    extension = file.filename.rsplit(".", 1)[-1].lower()
    filename = f"{uuid.uuid4().hex}.{extension}"

    # Full path to save the file
    filepath = os.path.join(target, filename)

    # Save the uploaded file
    try:
        with open(filepath, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    finally:
        await file.close()

    # Create MongoDB document
    document = {
        "filename": filename,
        "folder": folder,
        "original_name": file.filename,
        "content_type": file.content_type,
        "size": os.path.getsize(filepath),
        "url": f"/uploads/{folder}/{filename}",
        "uploaded_at": datetime.utcnow()
    }

    # Save metadata to MongoDB
    result = await db.media.insert_one(document)

    document["_id"] = str(result.inserted_id)

    return document


@router.get("/media/")
async def list_media():

    files = []

    async for item in db.media.find():
        item["_id"] = str(item["_id"])
        files.append(item)

    return files


@router.delete("/media/{media_id}")
async def delete_media(media_id: str):

    media = await db.media.find_one(
        {
            "_id": ObjectId(media_id)
        }
    )

    if not media:
        return {
            "message": "Media not found."
        }

    path = os.path.join(
        BASE_UPLOAD,
        media["folder"],
        media["filename"]
    )

    if os.path.exists(path):
        os.remove(path)

    await db.media.delete_one(
        {
            "_id": ObjectId(media_id)
        }
    )

    return {
        "message": "Media deleted successfully."
    }