from pydantic import BaseModel
from typing import List, Optional


class Portfolio(BaseModel):

    # =====================================
    # Profile Information
    # =====================================

    full_name: str

    title: str

    bio: str

    location: str

    email: str

    phone: str

    github: str

    linkedin: str

    profile_image: Optional[str] = ""

    # =====================================
    # Hero Section
    # =====================================

    hero_title: str

    hero_subtitle: str

    hero_background: Optional[str] = ""

    # =====================================
    # Resume
    # =====================================

    resume: str

    # =====================================
    # Skills
    # =====================================

    skills: List[str]

    # =====================================
    # Theme Settings
    # =====================================

    theme_color: Optional[str] = "#0d6efd"

    background_effect: Optional[str] = "Particles"

    # =====================================
    # Social Media
    # =====================================

    twitter: Optional[str] = ""

    youtube: Optional[str] = ""

    website: Optional[str] = ""

    # =====================================
    # SEO & Portfolio
    # =====================================

    tagline: Optional[str] = ""

    years_of_experience: Optional[str] = ""

    availability: Optional[str] = "Available"

    # =====================================
    # Footer
    # =====================================

    copyright: Optional[str] = ""

    footer_message: Optional[str] = ""

    # =====================================
    # Statistics
    # =====================================

    completed_projects: Optional[int] = 0

    happy_clients: Optional[int] = 0

    certifications: Optional[int] = 0

    github_repositories: Optional[int] = 0