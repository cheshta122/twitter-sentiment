"""Unauthenticated read-only search for public Bluesky posts."""

from typing import Any, Dict, List
import time

import httpx


BLUESKY_SEARCH_URL = "https://api.bsky.app/xrpc/app.bsky.feed.searchPosts"


class BlueskyServiceError(Exception):
    """Raised when the public Bluesky search API cannot return results."""


class BlueskyService:
    @staticmethod
    def search_posts(query: str, search_by: str = "keyword", limit: int = 100) -> List[Dict[str, Any]]:
        clean_query = query.strip()
        if not clean_query:
            raise BlueskyServiceError("Search query cannot be empty.")

        params: Dict[str, Any] = {"q": clean_query, "limit": min(max(limit, 10), 100)}
        if search_by == "hashtag":
            params["q"] = f"#{clean_query.lstrip('#')}"
        elif search_by == "username":
            author = clean_query.lstrip("@").strip()
            if not author.startswith("did:") and "." not in author:
                author = f"{author}.bsky.social"
            params["q"] = "*"
            params["author"] = author

        rows: List[Dict[str, Any]] = []
        target_count = min(max(limit, 10), 100)

        try:
            with httpx.Client(timeout=15.0, headers={"User-Agent": "TweetSense/2.0"}) as client:
                params["limit"] = target_count
                response = client.get(BLUESKY_SEARCH_URL, params=params)
                if response.status_code == 403:
                    # Retry one first-page request; do not paginate because the
                    # public AppView currently rejects cursor requests.
                    time.sleep(0.4)
                    response = client.get(BLUESKY_SEARCH_URL, params=params)
                response.raise_for_status()
                payload = response.json()

                for post in payload.get("posts", [])[:target_count]:
                    record = post.get("record") or {}
                    author = post.get("author") or {}
                    rows.append({
                        "tweet_id": post.get("uri", ""),
                        "username": author.get("handle", "unknown"),
                        "text": record.get("text", ""),
                        "likes": int(post.get("likeCount", 0) or 0),
                        "retweets": int(post.get("repostCount", 0) or 0),
                        "timestamp": record.get("createdAt") or post.get("indexedAt", ""),
                        "source": "bluesky",
                    })
        except httpx.HTTPStatusError as exc:
            status_code = exc.response.status_code
            if status_code == 429:
                raise BlueskyServiceError("Bluesky search is rate-limited. Wait a little and try again.") from exc
            raise BlueskyServiceError(f"Bluesky API returned HTTP {status_code}.") from exc
        except httpx.RequestError as exc:
            raise BlueskyServiceError("Could not connect to the Bluesky public search API.") from exc

        return rows
