from fastapi import APIRouter, HTTPException
from bson import ObjectId

from app.database import db
from app.models.message import Message

router = APIRouter(
    prefix="/messages",
    tags=["Messages"]
)


@router.post("/")
async def create_message(message: Message):

    result = await db.messages.insert_one(message.dict())

    return {
        "message": "Message sent successfully",
        "id": str(result.inserted_id)
    }


@router.get("/")
async def get_messages():

    messages = await db.messages.find().sort("_id", -1).to_list(100)

    for item in messages:
        item["_id"] = str(item["_id"])

    return messages


@router.delete("/{message_id}")
async def delete_message(message_id: str):

    result = await db.messages.delete_one(
        {"_id": ObjectId(message_id)}
    )

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Message not found"
        )

    return {
        "message": "Message deleted successfully"
    }