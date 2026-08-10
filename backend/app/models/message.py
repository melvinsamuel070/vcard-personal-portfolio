from pydantic import BaseModel
from datetime import datetime


class Message(BaseModel):
    fullname: str
    email: str
    message: str
    created_at: datetime = datetime.utcnow()