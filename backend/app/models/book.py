from pydantic import BaseModel
from typing import Optional


class Book(BaseModel):

    title: str

    author: str

    description: str

    category: str

    cover: Optional[str] = ""

    pdf: Optional[str] = ""

    download_url: Optional[str] = ""

    purchase_url: Optional[str] = ""

    featured: bool = False

    reading_status: str = "Wishlist"

    