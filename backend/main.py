"""FastAPI application entry point."""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import CORS_ORIGINS
from database import init_db
from auth.routes import router as auth_router
from stocks.routes import router as stocks_router
from favorites.routes import router as favorites_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize database indexes on startup."""
    init_db()
    yield


app = FastAPI(
    title="Stock Market Analyzer API",
    description="Full-stack stock analysis with JWT auth, technical indicators, and favorites",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth_router)
app.include_router(stocks_router)
app.include_router(favorites_router)


@app.get("/")
async def root():
    return {"message": "Stock Market Analyzer API", "docs": "/docs"}
