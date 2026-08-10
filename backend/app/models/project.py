from pydantic import BaseModel, Field
from typing import List
from datetime import datetime


class Project(BaseModel):

    # =====================================
    # Basic Information
    # =====================================

    title: str

    slug: str

    short_description: str

    description: str

    github: str

    live_demo: str = ""

    # =====================================
    # Media
    # =====================================

    thumbnail: str = ""

    screenshots: List[str] = Field(default_factory=list)

    architecture_image: str = ""

    demo_video: str = ""

    youtube_url: str = ""

    documentation_pdf: str = ""

    # =====================================
    # Technologies
    # =====================================

    tech_stack: List[str] = Field(default_factory=list)

    # =====================================
    # Project Settings
    # =====================================

    featured: bool = False

    status: str = "Completed"

    difficulty: str = "Intermediate"

    # =====================================
    # Project Details
    # =====================================

    project_duration: str = ""

    team_size: str = ""

    role: str = ""

    problem_statement: str = ""

    solution: str = ""

    challenges: str = ""

    lessons_learned: str = ""

    # =====================================
    # Timestamps
    # =====================================

    created_at: datetime = Field(default_factory=datetime.utcnow)

    updated_at: datetime = Field(default_factory=datetime.utcnow)