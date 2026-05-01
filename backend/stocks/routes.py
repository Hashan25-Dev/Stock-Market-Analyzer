"""Stock data API routes."""

from fastapi import APIRouter, HTTPException, Query
import yfinance as yf
import pandas as pd
import numpy as np
from stocks.models import CompareRequest
from stocks.analysis import enrich_dataframe, detect_trend, generate_signals

router = APIRouter(prefix="/api/stocks", tags=["Stocks"])

INTRADAY_INTERVALS = {"1m", "2m", "5m", "15m", "30m", "60m", "90m", "1h"}


def _format_datetime(idx, interval: str) -> str:
    """Format index timestamp: include time for intraday intervals, date-only otherwise."""
    if interval in INTRADAY_INTERVALS:
        # Include hours:minutes for intraday
        if hasattr(idx, "strftime"):
            return idx.strftime("%Y-%m-%d %H:%M")
        return str(idx)
    else:
        if hasattr(idx, "date"):
            return str(idx.date())
        return str(idx)


def _safe_float(val):
    """Convert numpy/pandas numeric types to native Python float."""
    if val is None or (isinstance(val, float) and np.isnan(val)):
        return None
    return float(val)


@router.get("/search")
async def search_stock(symbol: str = Query(..., description="Stock ticker symbol")):
    """Get current stock info for a given symbol."""
    try:
        ticker = yf.Ticker(symbol.upper())
        info = ticker.info

        if not info or info.get("regularMarketPrice") is None:
            # Try fast_info as fallback
            try:
                fi = ticker.fast_info
                return {
                    "symbol": symbol.upper(),
                    "name": info.get("shortName", symbol.upper()),
                    "current_price": _safe_float(getattr(fi, "last_price", None)),
                    "open": _safe_float(getattr(fi, "open", None)),
                    "previous_close": _safe_float(getattr(fi, "previous_close", None)),
                    "day_high": _safe_float(getattr(fi, "day_high", None)),
                    "day_low": _safe_float(getattr(fi, "day_low", None)),
                    "volume": _safe_float(getattr(fi, "last_volume", None)),
                    "market_cap": _safe_float(getattr(fi, "market_cap", None)),
                    "fifty_two_week_high": _safe_float(getattr(fi, "year_high", None)),
                    "fifty_two_week_low": _safe_float(getattr(fi, "year_low", None)),
                    "currency": info.get("currency", "USD"),
                }
            except Exception:
                raise HTTPException(status_code=404, detail=f"Stock '{symbol}' not found")

        return {
            "symbol": info.get("symbol", symbol.upper()),
            "name": info.get("shortName", info.get("longName", symbol.upper())),
            "current_price": _safe_float(info.get("regularMarketPrice") or info.get("currentPrice")),
            "open": _safe_float(info.get("regularMarketOpen") or info.get("open")),
            "previous_close": _safe_float(info.get("regularMarketPreviousClose") or info.get("previousClose")),
            "day_high": _safe_float(info.get("regularMarketDayHigh") or info.get("dayHigh")),
            "day_low": _safe_float(info.get("regularMarketDayLow") or info.get("dayLow")),
            "volume": _safe_float(info.get("regularMarketVolume") or info.get("volume")),
            "market_cap": _safe_float(info.get("marketCap")),
            "fifty_two_week_high": _safe_float(info.get("fiftyTwoWeekHigh")),
            "fifty_two_week_low": _safe_float(info.get("fiftyTwoWeekLow")),
            "currency": info.get("currency", "USD"),
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching stock data: {str(e)}")


@router.get("/historical")
async def get_historical_data(
    symbol: str = Query(..., description="Stock ticker symbol"),
    period: str = Query("1mo", description="Time period: 1d,5d,1mo,3mo,6mo,1y,2y,5y,max"),
    interval: str = Query("1d", description="Data interval: 1m,5m,15m,1h,1d,1wk,1mo"),
):
    """Get historical OHLCV data with technical indicators."""
    try:
        ticker = yf.Ticker(symbol.upper())
        df = ticker.history(period=period, interval=interval)

        if df.empty:
            raise HTTPException(status_code=404, detail=f"No historical data for '{symbol}'")

        # Add technical indicators
        df = enrich_dataframe(df)
        trend = detect_trend(df)
        signals = generate_signals(df)

        # Convert to JSON-serializable records
        records = []
        for idx, row in df.iterrows():
            date_str = _format_datetime(idx, interval)
            records.append(
                {
                    "date": date_str,
                    "open": round(float(row["Open"]), 2),
                    "high": round(float(row["High"]), 2),
                    "low": round(float(row["Low"]), 2),
                    "close": round(float(row["Close"]), 2),
                    "volume": int(row["Volume"]) if not np.isnan(row["Volume"]) else 0,
                    "sma_20": round(float(row["SMA_20"]), 2) if not np.isnan(row["SMA_20"]) else None,
                    "sma_50": round(float(row["SMA_50"]), 2) if not np.isnan(row["SMA_50"]) else None,
                    "ema_12": round(float(row["EMA_12"]), 2) if not np.isnan(row["EMA_12"]) else None,
                    "ema_26": round(float(row["EMA_26"]), 2) if not np.isnan(row["EMA_26"]) else None,
                }
            )

        return {
            "symbol": symbol.upper(),
            "period": period,
            "interval": interval,
            "trend": trend,
            "signals": signals,
            "data": records,
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching historical data: {str(e)}")


@router.post("/compare")
async def compare_stocks(body: CompareRequest):
    """Compare multiple stocks over the same time period (normalized to %)."""
    if len(body.symbols) < 2:
        raise HTTPException(status_code=400, detail="Provide at least 2 symbols to compare")
    if len(body.symbols) > 5:
        raise HTTPException(status_code=400, detail="Maximum 5 symbols for comparison")

    try:
        result = {}
        for symbol in body.symbols:
            ticker = yf.Ticker(symbol.upper())
            df = ticker.history(period=body.period)

            if df.empty:
                continue

            # Normalize to percentage change from first close
            first_close = df["Close"].iloc[0]
            normalized = ((df["Close"] - first_close) / first_close * 100).round(2)

            records = []
            for idx, val in normalized.items():
                date_str = str(idx.date()) if hasattr(idx, "date") else str(idx)
                records.append({"date": date_str, "change_pct": float(val)})

            result[symbol.upper()] = records

        if not result:
            raise HTTPException(status_code=404, detail="No data found for the given symbols")

        return {"period": body.period, "comparison": result}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error comparing stocks: {str(e)}")
