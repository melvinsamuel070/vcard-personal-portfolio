from fastapi import APIRouter, HTTPException, UploadFile, File, Depends
from bson import ObjectId
from datetime import datetime
from pathlib import Path
import os
import re
import shutil

from app.database import db
from app.models.project import Project
from app.dependencies import get_current_admin

router = APIRouter(
    prefix="/projects",
    tags=["Projects"]
)


# =========================================================
# UPLOAD CONFIGURATION
# =========================================================

BASE_DIR = Path(__file__).resolve().parents[2]
UPLOAD_DIR = BASE_DIR / "uploads"
PROJECT_UPLOAD_DIR = UPLOAD_DIR / "projects"


ALLOWED_IMAGE_EXTENSIONS = {
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
}

ALLOWED_DOCUMENT_EXTENSIONS = {
    ".pdf",
}


# =========================================================
# HELPERS
# =========================================================

def generate_slug(title: str) -> str:
    slug = title.lower().strip()
    slug = re.sub(r"[^a-z0-9\s-]", "", slug)
    slug = re.sub(r"\s+", "-", slug)
    slug = re.sub(r"-+", "-", slug)

    return slug.strip("-")


def safe_filename(filename: str) -> str:
    filename = os.path.basename(filename)

    return re.sub(
        r"[^a-zA-Z0-9._-]",
        "_",
        filename
    )


def project_exists(project_id: str):
    if not ObjectId.is_valid(project_id):
        raise HTTPException(
            status_code=400,
            detail="Invalid project ID"
        )


# =========================================================
# GET ALL PROJECTS
# PUBLIC
# =========================================================

@router.get("/")
async def get_projects():

    projects = await db.projects \
        .find() \
        .sort("created_at", -1) \
        .to_list(100)

    for project in projects:
        project["_id"] = str(project["_id"])

    return projects


# =========================================================
# GET PROJECT BY SLUG
# PUBLIC
# =========================================================

@router.get("/slug/{slug}")
async def get_project_by_slug(slug: str):

    project = await db.projects.find_one(
        {"slug": slug}
    )

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    project["_id"] = str(project["_id"])

    return project


# =========================================================
# GET PROJECT BY ID
# PUBLIC
# =========================================================

@router.get("/{project_id}")
async def get_project(project_id: str):

    project_exists(project_id)

    project = await db.projects.find_one(
        {"_id": ObjectId(project_id)}
    )

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    project["_id"] = str(project["_id"])

    return project


# =========================================================
# CREATE PROJECT
# ADMIN ONLY
# =========================================================

@router.post("/")
async def add_project(
    project: Project,
    admin=Depends(get_current_admin)
):

    data = project.model_dump()

    if not data.get("title"):
        raise HTTPException(
            status_code=400,
            detail="Project title is required"
        )

    if not data.get("slug"):
        data["slug"] = generate_slug(
            data["title"]
        )

    existing = await db.projects.find_one(
        {"slug": data["slug"]}
    )

    if existing:
        raise HTTPException(
            status_code=400,
            detail="A project with this slug already exists."
        )

    now = datetime.utcnow()

    data["created_at"] = now
    data["updated_at"] = now

    result = await db.projects.insert_one(data)

    data["_id"] = str(result.inserted_id)

    return data


# =========================================================
# UPDATE PROJECT
# ADMIN ONLY
# =========================================================

@router.put("/{project_id}")
async def update_project(
    project_id: str,
    project: Project,
    admin=Depends(get_current_admin)
):

    project_exists(project_id)

    data = project.model_dump()

    if not data.get("title"):
        raise HTTPException(
            status_code=400,
            detail="Project title is required"
        )

    if not data.get("slug"):
        data["slug"] = generate_slug(
            data["title"]
        )

    existing = await db.projects.find_one({
        "slug": data["slug"],
        "_id": {
            "$ne": ObjectId(project_id)
        }
    })

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Slug already exists."
        )

    data["updated_at"] = datetime.utcnow()

    result = await db.projects.update_one(
        {"_id": ObjectId(project_id)},
        {"$set": data}
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    updated_project = await db.projects.find_one(
        {"_id": ObjectId(project_id)}
    )

    updated_project["_id"] = str(
        updated_project["_id"]
    )

    return updated_project


# =========================================================
# DELETE PROJECT
# ADMIN ONLY
# =========================================================

@router.delete("/{project_id}")
async def delete_project(
    project_id: str,
    admin=Depends(get_current_admin)
):

    project_exists(project_id)

    result = await db.projects.delete_one(
        {"_id": ObjectId(project_id)}
    )

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    return {
        "message": "Project deleted successfully"
    }


# =========================================================
# UPLOAD PROJECT MEDIA
# ADMIN ONLY
# =========================================================

@router.post("/upload")
async def upload_project_media(
    file: UploadFile = File(...),
    admin=Depends(get_current_admin)
):

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="No file supplied."
        )

    original_name = os.path.basename(
        file.filename
    )

    extension = Path(
        original_name
    ).suffix.lower()

    if extension not in ALLOWED_IMAGE_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=(
                "Invalid project image format. "
                "Use JPG, JPEG, PNG or WEBP."
            )
        )

    PROJECT_UPLOAD_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    filename = safe_filename(
        original_name
    )

    file_path = PROJECT_UPLOAD_DIR / filename

    base = file_path.stem
    extension = file_path.suffix

    counter = 1

    while file_path.exists():

        filename = (
            f"{base}_{counter}{extension}"
        )

        file_path = (
            PROJECT_UPLOAD_DIR / filename
        )

        counter += 1

    with open(file_path, "wb") as buffer:

        shutil.copyfileobj(
            file.file,
            buffer
        )

    return {
        "message": "Project media uploaded successfully",
        "filename": filename,
        "url": f"/uploads/projects/{filename}"
    }


# =========================================================
# UPLOAD PROJECT DOCUMENTATION
# ADMIN ONLY
# =========================================================

@router.post("/upload-documentation")
async def upload_project_documentation(
    file: UploadFile = File(...),
    admin=Depends(get_current_admin)
):

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="No file supplied."
        )

    original_name = os.path.basename(
        file.filename
    )

    extension = Path(
        original_name
    ).suffix.lower()

    if extension not in ALLOWED_DOCUMENT_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Only PDF documentation is supported."
        )

    PROJECT_UPLOAD_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    filename = safe_filename(
        original_name
    )

    file_path = PROJECT_UPLOAD_DIR / filename

    base = file_path.stem
    extension = file_path.suffix

    counter = 1

    while file_path.exists():

        filename = (
            f"{base}_{counter}{extension}"
        )

        file_path = (
            PROJECT_UPLOAD_DIR / filename
        )

        counter += 1

    with open(file_path, "wb") as buffer:

        shutil.copyfileobj(
            file.file,
            buffer
        )

    return {
        "message": "Project documentation uploaded successfully",
        "filename": filename,
        "url": f"/uploads/projects/{filename}"
    }