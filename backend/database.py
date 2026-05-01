"""MongoDB connection and collection references."""

from pymongo import MongoClient, ASCENDING
from config import MONGO_URI, DB_NAME

client = MongoClient(MONGO_URI)
db = client[DB_NAME]

# Collections
users_collection = db["users"]
favorites_collection = db["favorites"]


def init_db():
    """Create indexes for the database collections."""
    users_collection.create_index([("email", ASCENDING)], unique=True)
    users_collection.create_index([("username", ASCENDING)], unique=True)
    favorites_collection.create_index(
        [("user_id", ASCENDING), ("stock_symbol", ASCENDING)], unique=True
    )
