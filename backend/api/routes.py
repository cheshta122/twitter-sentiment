"""
api/routes.py
Production API endpoints for TweetSense:
- Search & Analyse (Local Dataset & Live Twitter/X API v2)
- Single Tweet Deep Analysis (Sentiment, Sarcasm, Feature Attribution)
- Model Architecture & Empirical Benchmark Information
- Word Cloud & CSV Export
- Health & Dataset Stats
"""

import io
import csv
import json
import os
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, HTTPException, Query, Body, status
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from core.dataset import DatasetManager
from services.sentiment_service import SentimentService
from services.bluesky_service import BlueskyService, BlueskyServiceError
from services.twitter_service import (
    TwitterService,
    TwitterServiceError,
    TwitterConfigError,
    TwitterAuthError,
    TwitterRateLimitError,
    TwitterForbiddenError,
    TwitterNetworkError,
)
from core.analytics import (
    compute_summary,
    compute_keywords,
    compute_hashtags,
    generate_wordcloud,
)

router = APIRouter()

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
REPORT_PATH = os.path.join(BASE_DIR, "ml", "evaluation_report.json")


# ── Pydantic Request Models ──────────────────────────────────────────────────
class SingleTweetRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=5000, description="Raw tweet text to analyze")


class IngestTweetRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=5000, description="Raw tweet text to analyze and ingest")
    username: Optional[str] = Field("anonymous", max_length=100, description="Author handle")
    likes: Optional[int] = Field(0, ge=0, description="Initial likes count")
    retweets: Optional[int] = Field(0, ge=0, description="Initial retweets count")


# ── Helper: search & analyze ─────────────────────────────────────────────────
def _execute_search(
    query: str,
    search_by: str,
    limit: int,
    source: str,
) -> List[Dict[str, Any]]:
    """Retrieve raw tweets from either Live X or Local Dataset, then run NLP pipeline."""
    clean_q = query.strip()
    if not clean_q:
        raise HTTPException(status_code=400, detail="Search query cannot be empty.")

    if source == "bluesky":
        try:
            raw_tweets = BlueskyService.search_posts(clean_q, search_by=search_by, limit=limit)
        except BlueskyServiceError as e:
            raise HTTPException(
                status_code=502,
                detail={"error": "Bluesky search failed.", "message": str(e)},
            ) from e
    elif source == "live":
        try:
            raw_tweets = TwitterService.search_recent_tweets(clean_q, search_by=search_by, limit=limit)
        except TwitterConfigError as e:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail={
                    "error": "Twitter API credentials not configured.",
                    "message": e.message,
                    "code": e.error_code,
                    "suggestion": "Configure TWITTER_BEARER_TOKEN in backend/.env or switch to 'Local Dataset' mode.",
                },
            )
        except TwitterAuthError as e:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail={
                    "error": "Authentication failed with Twitter API.",
                    "message": e.message,
                    "code": e.error_code,
                },
            )
        except TwitterRateLimitError as e:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail={
                    "error": "Twitter API rate limit exceeded.",
                    "message": e.message,
                    "code": e.error_code,
                    "suggestion": "Switch to 'Local Dataset' mode for uninterrupted offline analysis.",
                },
            )
        except TwitterForbiddenError as e:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail={
                    "error": "Twitter API access forbidden.",
                    "message": e.message,
                    "code": e.error_code,
                },
            )
        except TwitterNetworkError as e:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail={
                    "error": "Network failure reaching Twitter API.",
                    "message": e.message,
                    "code": e.error_code,
                },
            )
        except TwitterServiceError as e:
            raise HTTPException(
                status_code=e.status_code,
                detail={"error": "Twitter API error", "message": e.message, "code": e.error_code},
            )
    else:  # local dataset
        raw_tweets = DatasetManager.search(clean_q, search_by=search_by, limit=limit)

    if not raw_tweets:
        return []

    results: List[Dict[str, Any]] = []
    for r in raw_tweets:
        analysed = SentimentService.analyse_tweet_row(r)
        results.append(analysed)

    return results


# ── GET /api/search ───────────────────────────────────────────────────────────
@router.get("/search")
def search_tweets(
    query: str = Query(..., description="Keyword, hashtag, or username to search"),
    search_by: str = Query("keyword", description="One of: keyword | hashtag | username"),
    limit: int = Query(100, ge=10, le=500, description="Max tweets to return"),
    source: str = Query("local", description="Data source: 'local', 'live' (X API), or 'bluesky' (public Bluesky API)"),
):
    """
    Search posts using the Local Dataset, Live X API v2, or public Bluesky API.
    Runs context-aware sentiment inference and sarcasm detection on all returned posts.
    """
    if search_by not in ("keyword", "hashtag", "username"):
        raise HTTPException(status_code=422, detail="search_by must be one of: keyword, hashtag, username")

    if source not in ("local", "live", "bluesky"):
        raise HTTPException(status_code=422, detail="source must be one of: local, live, bluesky")

    tweets = _execute_search(query, search_by, limit, source)
    summary = compute_summary(tweets)
    keywords = compute_keywords(tweets)
    hashtags = compute_hashtags(tweets)

    return {
        "query": query,
        "search_by": search_by,
        "source": source,
        "tweets": tweets,
        "summary": summary,
        "keywords": keywords,
        "hashtags": hashtags,
        "wordcloud": generate_wordcloud(tweets) if source == "bluesky" else None,
    }


# ── POST /api/analyze-tweet ───────────────────────────────────────────────────
@router.post("/analyze-tweet")
def analyze_single_tweet(payload: SingleTweetRequest):
    """
    Dedicated endpoint for analyzing an individual tweet.
    Returns sentiment classification, probability distribution, sarcasm analysis,
    and explainable feature attribution.
    """
    try:
        result = SentimentService.analyse_single_tweet(payload.text)
        return result
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Inference error: {str(e)}")


# ── POST /api/ingest-tweet ───────────────────────────────────────────────────
@router.post("/ingest-tweet")
def ingest_new_tweet(payload: IngestTweetRequest):
    """
    Ingest a new custom tweet into the platform's in-memory dataset session,
    run sentiment and sarcasm NLP inference, and make it instantly searchable.
    """
    try:
        raw_row = DatasetManager.ingest_tweet(
            text=payload.text,
            username=payload.username or "anonymous",
            likes=payload.likes or 0,
            retweets=payload.retweets or 0,
        )
        analyzed = SentimentService.analyse_tweet_row(raw_row)
        return {
            "status": "success",
            "message": "Tweet successfully ingested into platform dataset.",
            "tweet": analyzed,
            "total_dataset_size": len(DatasetManager.get()),
        }
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Ingestion error: {str(e)}")


# ── GET /api/model/info ───────────────────────────────────────────────────────
@router.get("/model/info")
def get_model_info():
    """
    Return technical model specification, empirical evaluation metrics,
    and confusion matrix comparison between baseline VADER and the trained TweetSense model.
    """
    report = {}
    if os.path.exists(REPORT_PATH):
        try:
            with open(REPORT_PATH, "r", encoding="utf-8") as f:
                report = json.load(f)
        except Exception:
            report = {}

    return {
        "status": "ready",
        "active_models": {
            "sentiment": "TweetSense Calibrated N-Gram Classifier (Logistic Regression + TF-IDF)",
            "sarcasm": "Dedicated Lexical Contrast & Hyperbolic Sarcasm Classifier",
            "fallback": "NLTK VADER Rule-Based Lexicon",
        },
        "evaluation_benchmark": report,
    }


# ── GET /api/wordcloud ────────────────────────────────────────────────────────
@router.get("/wordcloud")
def get_wordcloud(
    query: str = Query(...),
    search_by: str = Query("keyword"),
    limit: int = Query(200, ge=10, le=500),
    source: str = Query("local"),
):
    """Generate a high-contrast word cloud PNG image (base64 data-URI)."""
    tweets = _execute_search(query, search_by, limit, source)
    if not tweets:
        raise HTTPException(status_code=404, detail="No tweets found for this query to generate word cloud.")
    image = generate_wordcloud(tweets)
    return {"image": image}


# ── GET /api/export ───────────────────────────────────────────────────────────
@router.get("/export")
def export_csv(
    query: str = Query(...),
    search_by: str = Query("keyword"),
    limit: int = Query(500, ge=10, le=500),
    source: str = Query("local"),
):
    """Download analysed tweets as a CSV file."""
    tweets = _execute_search(query, search_by, limit, source)
    if not tweets:
        raise HTTPException(status_code=404, detail="No tweets found to export.")

    output = io.StringIO()
    fieldnames = [
        "tweet_id", "username", "timestamp", "source", "text",
        "sentiment", "confidence", "score", "is_sarcastic", "sarcasm_status",
        "retweets", "likes", "hashtags"
    ]
    writer = csv.DictWriter(output, fieldnames=fieldnames, extrasaction="ignore")
    writer.writeheader()
    for t in tweets:
        sarcasm_data = t.get("sarcasm", {})
        row = {
            "tweet_id": t.get("tweet_id", ""),
            "username": t.get("username", ""),
            "timestamp": t.get("timestamp", ""),
            "source": t.get("source", source),
            "text": t.get("text", ""),
            "sentiment": t.get("sentiment", ""),
            "confidence": t.get("confidence", 0.0),
            "score": t.get("score", 0.0),
            "is_sarcastic": sarcasm_data.get("is_sarcastic", False) if isinstance(sarcasm_data, dict) else False,
            "sarcasm_status": sarcasm_data.get("label", "Not Sarcastic") if isinstance(sarcasm_data, dict) else "Not Sarcastic",
            "retweets": t.get("retweets", 0),
            "likes": t.get("likes", 0),
            "hashtags": " ".join(t.get("hashtags", [])),
        }
        writer.writerow(row)

    output.seek(0)
    filename = f"tweetsense_{query[:25].replace(' ', '_')}_{source}.csv"
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )


# ── GET /api/stats ────────────────────────────────────────────────────────────
@router.get("/stats")
def dataset_stats():
    """Return overview dataset statistics without crashing."""
    return DatasetManager.stats()


# ── GET /api/health ───────────────────────────────────────────────────────────
@router.get("/health")
def health_check():
    """System health check for backend availability and subsystem status."""
    return {
        "status": "healthy",
        "dataset_ready": DatasetManager._df is not None,
        "sentiment_model_loaded": SentimentService._sentiment_pipeline is not None,
        "sarcasm_model_loaded": SentimentService._sarcasm_pipeline is not None,
        "twitter_api_configured": TwitterService.is_configured(),
    }
