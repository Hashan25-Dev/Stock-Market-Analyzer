"""Pydantic models for stock data."""

from pydantic import BaseModel


class StockSearchQuery(BaseModel):
    symbol: str


class HistoricalQuery(BaseModel):
    symbol: str
    period: str = "1mo"
    interval: str = "1d"


class CompareRequest(BaseModel):
    symbols: list[str]
    period: str = "1mo"
