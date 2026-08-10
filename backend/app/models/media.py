from pydantic import BaseModel
from datetime import datetime

class Media(BaseModel):

    filename: str

    original_name: str

    folder: str

    file_type: str

    url: str

    created_at: datetime = datetime.utcnow()