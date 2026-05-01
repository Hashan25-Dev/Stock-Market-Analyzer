"""Technical analysis: SMA, EMA, trend detection, buy/sell signals."""

import pandas as pd
import numpy as np


def compute_sma(df: pd.DataFrame, column: str = "Close", window: int = 20) -> pd.Series:
    """Compute Simple Moving Average."""
    return df[column].rolling(window=window, min_periods=1).mean()


def compute_ema(df: pd.DataFrame, column: str = "Close", span: int = 12) -> pd.Series:
    """Compute Exponential Moving Average."""
    return df[column].ewm(span=span, adjust=False).mean()


def detect_trend(df: pd.DataFrame) -> str:
    """
    Detect overall trend based on higher-highs/higher-lows pattern.
    Returns 'Uptrend', 'Downtrend', or 'Sideways'.
    """
    if len(df) < 5:
        return "Insufficient data"

    highs = df["High"].values
    lows = df["Low"].values

    # Compare recent segments
    mid = len(highs) // 2
    first_half_high = np.mean(highs[:mid])
    second_half_high = np.mean(highs[mid:])
    first_half_low = np.mean(lows[:mid])
    second_half_low = np.mean(lows[mid:])

    if second_half_high > first_half_high and second_half_low > first_half_low:
        return "Uptrend"
    elif second_half_high < first_half_high and second_half_low < first_half_low:
        return "Downtrend"
    else:
        return "Sideways"


def generate_signals(df: pd.DataFrame) -> list[dict]:
    """
    Generate buy/sell signals based on SMA crossover.
    Buy  = short-term SMA crosses ABOVE long-term SMA
    Sell = short-term SMA crosses BELOW long-term SMA
    """
    if len(df) < 2:
        return []

    sma_short = compute_sma(df, window=10)
    sma_long = compute_sma(df, window=30)

    signals = []
    for i in range(1, len(df)):
        prev_diff = sma_short.iloc[i - 1] - sma_long.iloc[i - 1]
        curr_diff = sma_short.iloc[i] - sma_long.iloc[i]

        if prev_diff <= 0 and curr_diff > 0:
            signals.append(
                {
                    "index": i,
                    "date": str(df.index[i].date()) if hasattr(df.index[i], "date") else str(df.index[i]),
                    "type": "BUY",
                    "price": float(df["Close"].iloc[i]),
                }
            )
        elif prev_diff >= 0 and curr_diff < 0:
            signals.append(
                {
                    "index": i,
                    "date": str(df.index[i].date()) if hasattr(df.index[i], "date") else str(df.index[i]),
                    "type": "SELL",
                    "price": float(df["Close"].iloc[i]),
                }
            )

    return signals


def enrich_dataframe(df: pd.DataFrame) -> pd.DataFrame:
    """Add all technical indicators to a price dataframe."""
    df = df.copy()
    df["SMA_20"] = compute_sma(df, window=20)
    df["SMA_50"] = compute_sma(df, window=50)
    df["EMA_12"] = compute_ema(df, span=12)
    df["EMA_26"] = compute_ema(df, span=26)
    return df
