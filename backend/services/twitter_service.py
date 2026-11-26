"""
services/twitter_service.py
Official Twitter/X API v2 integration service.
Handles authenticated recent search, pagination, response normalisation,
and comprehensive error categorization without exposing credentials to the client.
"""

import os
import re
from typing import List, Dict, Any, Optional
import httpx
from dotenv import load_dotenv

load_dotenv()

# Twitter API v2 Base Endpoint
TWITTER_API_V2_BASE = "https://api.twitter.com/2"


class TwitterServiceError(Exception):
    """Base exception for Twitter service errors."""
    def __init__(self, message: str, status_code: int = 400, error_code: str = "TWITTER_ERROR"):
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.error_code = error_code


class TwitterConfigError(TwitterServiceError):
    """Raised when TWITTER_BEARER_TOKEN is not configured."""
    def __init__(self, message: str = "Twitter API Bearer Token is not configured in backend/.env"):
        super().__init__(message, status_code=503, error_code="TOKEN_NOT_CONFIGURED")


class TwitterAuthError(TwitterServiceError):
    """Raised when credentials are invalid (401)."""
    def __init__(self, message: str = "Invalid or expired Twitter API Bearer Token (HTTP 401)."):
        super().__init__(message, status_code=401, error_code="AUTH_FAILED")


class TwitterForbiddenError(TwitterServiceError):
    """Raised when access tier or project permissions are insufficient (403)."""
    def __init__(self, message: str = "Access forbidden. Your Twitter API access level does not support this endpoint (HTTP 403)."):
        super().__init__(message, status_code=403, error_code="ACCESS_FORBIDDEN")


class TwitterRateLimitError(TwitterServiceError):
    """Raised when Twitter API rate limit is exceeded (429)."""
    def __init__(self, message: str = "Twitter API rate limit exceeded (HTTP 429). Please wait before retrying."):
        super().__init__(message, status_code=429, error_code="RATE_LIMITED")


class TwitterNetworkError(TwitterServiceError):
    """Raised on connection timeout or network failure."""
    def __init__(self, message: str = "Network connection to Twitter API failed or timed out."):
        super().__init__(message, status_code=502, error_code="NETWORK_FAILURE")


class TwitterService:
    """Service layer communicating with Twitter/X API v2."""

    @staticmethod
    def get_bearer_token() -> Optional[str]:
        """Fetch bearer token from environment."""
        token = os.getenv("TWITTER_BEARER_TOKEN", "").strip()
        return token if token else None

    @classmethod
    def is_configured(cls) -> bool:
        """Check if Twitter API credentials are present."""
        return bool(cls.get_bearer_token())

    @classmethod
    def build_query(cls, query: str, search_by: str) -> str:
        """Format the Twitter API v2 search query appropriately."""
        clean_q = query.strip().lstrip("#@")
        if not clean_q:
            raise TwitterServiceError("Search query cannot be empty.", status_code=422, error_code="EMPTY_QUERY")

        if search_by == "username":
            # Search tweets from user
            return f"from:{clean_q} -is:retweet"
        elif search_by == "hashtag":
            return f"#{clean_q} -is:retweet lang:en"
        else:  # keyword
            return f"{clean_q} -is:retweet lang:en"

    @classmethod
    def search_recent_tweets(
        cls,
        query: str,
        search_by: str = "keyword",
        limit: int = 25,
    ) -> List[Dict[str, Any]]:
        """
        Fetch recent tweets matching query from Twitter/X API v2.
        Paginates up to the requested limit (clamped between 10 and 500).
        Normalises the response into TweetSense standard schema.
        """
        token = cls.get_bearer_token()
        if not token:
            raise TwitterConfigError(
                "Twitter API integration requires a valid TWITTER_BEARER_TOKEN in backend/.env. "
                "Configure your token or switch data source to 'Local Dataset'."
            )

        api_query = cls.build_query(query, search_by)
        headers = {
            "Authorization": f"Bearer {token}",
            "User-Agent": "TweetSense-Analytics-v1.0",
        }

        collected_tweets: List[Dict[str, Any]] = []
        next_token: Optional[str] = None
        target_count = max(10, min(limit, 500))

        # Twitter API max_results is 10 to 100 per request
        page_size = min(target_count, 100)

        url = f"{TWITTER_API_V2_BASE}/tweets/search/recent"

        with httpx.Client(timeout=12.0) as client:
            while len(collected_tweets) < target_count:
                params = {
                    "query": api_query,
                    "max_results": page_size,
                    "tweet.fields": "created_at,public_metrics,author_id",
                    "expansions": "author_id",
                    "user.fields": "username,name,profile_image_url",
                }
                if next_token:
                    params["next_token"] = next_token

                try:
                    resp = client.get(url, headers=headers, params=params)
                except httpx.TimeoutException:
                    raise TwitterNetworkError("Request to Twitter API timed out.")
                except httpx.RequestError as exc:
                    raise TwitterNetworkError(f"Network error connecting to Twitter API: {str(exc)}")

                if resp.status_code == 401:
                    raise TwitterAuthError()
                elif resp.status_code == 403:
                    data = resp.json() if resp.text else {}
                    detail = data.get("detail", "Access forbidden by Twitter API.")
                    raise TwitterForbiddenError(f"Twitter API Access Error (403): {detail}")
                elif resp.status_code == 429:
                    raise TwitterRateLimitError()
                elif resp.status_code != 200:
                    data = resp.json() if resp.text else {}
                    detail = data.get("detail", f"Twitter API returned status {resp.status_code}")
                    raise TwitterServiceError(detail, status_code=resp.status_code)

                payload = resp.json()
                raw_tweets = payload.get("data", [])
                if not raw_tweets:
                    break

                # Create user lookup mapping
                users_map: Dict[str, str] = {}
                includes = payload.get("includes", {})
                for u in includes.get("users", []):
                    users_map[u["id"]] = u.get("username", "unknown")

                for t in raw_tweets:
                    author_id = t.get("author_id", "")
                    username = users_map.get(author_id, f"user_{author_id[:6]}")
                    metrics = t.get("public_metrics", {})

                    collected_tweets.append({
                        "tweet_id": str(t.get("id", "")),
                        "username": username,
                        "text": t.get("text", ""),
                        "likes": int(metrics.get("like_count", 0)),
                        "retweets": int(metrics.get("retweet_count", 0)),
                        "timestamp": t.get("created_at", ""),
                        "source": "live_x",
                    })

                    if len(collected_tweets) >= target_count:
                        break

                meta = payload.get("meta", {})
                next_token = meta.get("next_token")
                if not next_token:
                    break

        return collected_tweets
