from pydantic import BaseModel, Field
from typing import List


class ProjectCreate(BaseModel):
    title: str
    slug: str
    short_description: str
    description: str

    github: str
    live_demo: str = ""

    thumbnail: str = ""

    screenshots: List[str] = Field(default_factory=list)

    architecture_image: str = ""

    tech_stack: List[str] = Field(default_factory=list)

    featured: bool = False

    status: str = "Completed"

    difficulty: str = "Intermediate"


class ProjectUpdate(ProjectCreate):
    pass