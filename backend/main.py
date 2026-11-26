"""
main.py
FastAPI application entry point for TweetSense.
Loads datasets and pre-trained NLP models on startup.
Provides structured CORS, error handling, and health monitoring.
"""

import os
import sys
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

# Ensure backend root is on sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from api.routes import router
from core.dataset import DatasetManager
from services.sentiment_service import SentimentService

from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Preload dataset and NLP models on startup."""
    print("[Startup] Initializing TweetSense engine...")
    DatasetManager.load()
    SentimentService.load_models()
    print("[Startup] TweetSense backend ready for requests.")
    yield

# ── App Initialization ──────────────────────────────────────────────────────
app = FastAPI(
    title="TweetSense API",
    description="Production-grade Twitter/X Sentiment Analysis and Sarcasm Detection Engine",
    version="2.0.0",
    lifespan=lifespan,
)

# ── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Register Routes ──────────────────────────────────────────────────────────
app.include_router(router, prefix="/api")



@app.get("/")
def root():
    return {
        "app": "TweetSense",
        "version": "2.0.0",
        "status": "online",
        "docs_url": "/docs",
    }


# ── Direct Run ───────────────────────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    host = os.getenv("HOST", "0.0.0.0")
    uvicorn.run("main:app", host=host, port=port, reload=False)
