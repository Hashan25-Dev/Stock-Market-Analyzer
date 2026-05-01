"""Favorites API routes (all protected)."""

from fastapi import APIRouter, HTTPException, Depends, status
from datetime import datetime, timezone
from auth.dependencies import get_current_user
from database import favorites_collection
from favorites.models import FavoriteCreate, FavoriteResponse
from pymongo.errors import DuplicateKeyError

router = APIRouter(prefix="/api/favorites", tags=["Favorites"])


@router.get("/", response_model=list[FavoriteResponse])
async def get_favorites(current_user: dict = Depends(get_current_user)):
    """Get all favorite stocks for the current user."""
    favorites = favorites_collection.find({"user_id": current_user["user_id"]})
    return [
        FavoriteResponse(
            user_id=fav["user_id"],
            stock_symbol=fav["stock_symbol"],
            timestamp=fav["timestamp"],
        )
        for fav in favorites
    ]


@router.post("/", response_model=FavoriteResponse, status_code=201)
async def add_favorite(
    body: FavoriteCreate,
    current_user: dict = Depends(get_current_user),
):
    """Add a stock to the current user's favorites."""
    symbol = body.symbol.upper()
    timestamp = datetime.now(timezone.utc).isoformat()

    try:
        favorites_collection.insert_one(
            {
                "user_id": current_user["user_id"],
                "stock_symbol": symbol,
                "timestamp": timestamp,
            }
        )
    except DuplicateKeyError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"'{symbol}' is already in your favorites",
        )

    return FavoriteResponse(
        user_id=current_user["user_id"],
        stock_symbol=symbol,
        timestamp=timestamp,
    )


@router.delete("/{symbol}", status_code=200)
async def remove_favorite(
    symbol: str,
    current_user: dict = Depends(get_current_user),
):
    """Remove a stock from the current user's favorites."""
    result = favorites_collection.delete_one(
        {"user_id": current_user["user_id"], "stock_symbol": symbol.upper()}
    )

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"'{symbol}' not found in your favorites",
        )

    return {"message": f"'{symbol.upper()}' removed from favorites"}
