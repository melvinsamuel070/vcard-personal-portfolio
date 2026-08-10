from pathlib import Path
from fastapi import APIRouter, UploadFile, File
import os
import shutil

from app.database import db
from app.models.portfolio import Portfolio

router = APIRouter(
    prefix="/portfolio",
    tags=["Portfolio"]
)

# =====================================
# Upload Configuration
# =====================================

RESUME_UPLOAD_DIR = str(Path(__file__).resolve().parents[2] / "uploads" / "resume")
PROFILE_UPLOAD_DIR = str(Path(__file__).resolve().parents[2] / "uploads" / "profile")

os.makedirs(RESUME_UPLOAD_DIR, exist_ok=True)
os.makedirs(PROFILE_UPLOAD_DIR, exist_ok=True)


# =====================================
# Upload Resume
# =====================================

@router.post("/resume")
async def upload_resume(file: UploadFile = File(...)):

    # Only allow PDF files
    if not file.filename.lower().endswith(".pdf"):
        return {
            "error": "Only PDF files are allowed."
        }

    filename = "resume.pdf"

    file_path = os.path.join(
        RESUME_UPLOAD_DIR,
        filename
    )

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    resume_url = f"/uploads/resume/{filename}"

    # =====================================
    # Save Resume URL into MongoDB
    # =====================================

    existing = await db.portfolio.find_one()

    if existing:

        await db.portfolio.update_one(
            {"_id": existing["_id"]},
            {
                "$set": {
                    "resume": resume_url
                }
            }
        )

    else:

        await db.portfolio.insert_one(
            {
                "resume": resume_url
            }
        )

    return {
        "message": "Resume uploaded successfully",
        "url": resume_url
    }


# =====================================
# Upload Profile Image
# =====================================

@router.post("/profile-image")
async def upload_profile_image(file: UploadFile = File(...)):

    allowed = (
        ".jpg",
        ".jpeg",
        ".png",
        ".webp"
    )

    if not file.filename.lower().endswith(allowed):
        return {
            "error": "Only JPG, JPEG, PNG and WEBP images are allowed."
        }

    extension = os.path.splitext(file.filename)[1].lower()

    filename = f"profile{extension}"

    file_path = os.path.join(
        PROFILE_UPLOAD_DIR,
        filename
    )

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    image_url = f"/uploads/profile/{filename}"

    existing = await db.portfolio.find_one()

    if existing:

        await db.portfolio.update_one(
            {"_id": existing["_id"]},
            {
                "$set": {
                    "profile_image": image_url
                }
            }
        )

    else:

        await db.portfolio.insert_one(
            {
                "profile_image": image_url
            }
        )

    return {
        "message": "Profile image uploaded successfully",
        "url": image_url
    }


# =====================================
# Get Portfolio Information
# =====================================


# =====================================
# Upload Hero Background
# =====================================

HERO_UPLOAD_DIR = str(Path(__file__).resolve().parents[2] / "uploads" / "hero")

os.makedirs(
    HERO_UPLOAD_DIR,
    exist_ok=True
)


@router.post("/hero")
async def upload_hero_background(
    file: UploadFile = File(...)
):

    allowed = (
        ".jpg",
        ".jpeg",
        ".png",
        ".webp"
    )

    if not file.filename:
        return {
            "error": "No file selected."
        }

    if not file.filename.lower().endswith(allowed):
        return {
            "error": "Only JPG, JPEG, PNG and WEBP images are allowed."
        }

    extension = os.path.splitext(
        file.filename
    )[1].lower()

    filename = f"hero{extension}"

    file_path = os.path.join(
        HERO_UPLOAD_DIR,
        filename
    )

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(
            file.file,
            buffer
        )

    hero_url = f"/uploads/hero/{filename}"

    existing = await db.portfolio.find_one()

    if existing:

        await db.portfolio.update_one(
            {"_id": existing["_id"]},
            {
                "$set": {
                    "hero_background": hero_url
                }
            }
        )

    else:

        await db.portfolio.insert_one(
            {
                "hero_background": hero_url
            }
        )

    return {
        "message": "Hero background uploaded successfully",
        "url": hero_url
    }


@router.get("/")
async def get_portfolio():

    portfolio = await db.portfolio.find_one()

    if portfolio:
        portfolio["_id"] = str(portfolio["_id"])

    return portfolio


# =====================================
# Create or Update Portfolio
# =====================================

@router.post("/")
async def save_portfolio(portfolio: Portfolio):

    existing = await db.portfolio.find_one()

    data = portfolio.model_dump()

    if existing:

        # Preserve uploaded resume
        if not data.get("resume"):
            data["resume"] = existing.get("resume", "")

        # Preserve uploaded profile image
        if not data.get("profile_image"):
            data["profile_image"] = existing.get("profile_image", "")

        await db.portfolio.update_one(
            {"_id": existing["_id"]},
            {"$set": data}
        )

    else:

        await db.portfolio.insert_one(data)

    return {
        "message": "Portfolio updated successfully"
    }