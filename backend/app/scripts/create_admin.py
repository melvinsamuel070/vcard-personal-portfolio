import asyncio

from passlib.context import CryptContext
from motor.motor_asyncio import AsyncIOMotorClient

MONGO_URL = "mongodb+srv://kingsamuel412_db_user:f5OMMjYR2IoNCHlH@cluster0.wduaxiy.mongodb.net/?appName=Cluster0"
DATABASE = "portfolio_db"

pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")


async def main():
    client = AsyncIOMotorClient(MONGO_URL)

    db = client[DATABASE]

    await db.users.delete_many({})

    await db.users.insert_one(
        {
            "username": "melvinsamuel070",
            "password": pwd.hash("Samuel@2026DevOps")
        }
    )

    print("✅ Admin created")


asyncio.run(main())