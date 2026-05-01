"""Pydantic models for favorites."""

from pydantic import BaseModel
from datetime import datetime


class FavoriteCreate(BaseModel):
    symbol: str


class FavoriteResponse(BaseModel):
    user_id: str
    stock_symbol: str
    timestamp: str
