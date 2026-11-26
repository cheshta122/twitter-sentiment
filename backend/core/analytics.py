"""
core/analytics.py
Aggregation helpers: summary statistics, sarcasm metrics, trending keywords/hashtags, word cloud.
"""

import io
import base64
from collections import Counter
from typing import List, Dict, Any
from wordcloud import WordCloud, STOPWORDS

ADDITIONAL_STOPWORDS = {
    "https", "http", "www", "com", "co", "amp", "rt", "tweet", "twitter",
    "via", "one", "get", "got", "go", "going", "make", "know", "see",
    "really", "day", "today", "tomorrow", "time", "u", "ur", "im", "dont"
}
COMBINED_STOPWORDS = STOPWORDS.union(ADDITIONAL_STOPWORDS)


def compute_summary(tweets: List[Dict]) -> Dict[str, Any]:
    """Return total counts, percentage breakdowns, sarcasm statistics, and average confidence."""
    total = len(tweets)
    if total == 0:
        return {
            "total": 0,
            "positive": 0,
            "negative": 0,
            "neutral": 0,
            "pct_positive": 0.0,
            "pct_negative": 0.0,
            "pct_neutral": 0.0,
            "avg_score": 0.0,
            "avg_confidence": 0.0,
            "sarcasm_count": 0,
            "sarcasm_rate_pct": 0.0,
            "source": "none",
        }

    counts = Counter(t.get("sentiment", "neutral") for t in tweets)
    positive = counts.get("positive", 0)
    negative = counts.get("negative", 0)
    neutral = counts.get("neutral", 0)

    avg_score = round(sum(t.get("score", 0.0) for t in tweets) / total, 3)
    avg_conf = round(sum(t.get("confidence", 0.8) for t in tweets) / total, 3)

    # Sarcasm statistics
    sarcasm_count = sum(
        1 for t in tweets
        if isinstance(t.get("sarcasm"), dict) and t["sarcasm"].get("is_sarcastic", False)
    )
    sarcasm_rate = round((sarcasm_count / total) * 100, 1)

    # Detect data source from tweets
    source = tweets[0].get("source", "local_dataset") if tweets else "local_dataset"

    return {
        "total": total,
        "positive": positive,
        "negative": negative,
        "neutral": neutral,
        "pct_positive": round(positive / total * 100, 1),
        "pct_negative": round(negative / total * 100, 1),
        "pct_neutral": round(neutral / total * 100, 1),
        "avg_score": avg_score,
        "avg_confidence": avg_conf,
        "sarcasm_count": sarcasm_count,
        "sarcasm_rate_pct": sarcasm_rate,
        "source": source,
    }


def compute_keywords(tweets: List[Dict], top_n: int = 20) -> List[Dict]:
    """Return the top-N meaningful words from tweet text, excluding common stopwords."""
    all_words: List[str] = []
    for t in tweets:
        text = t.get("clean_text", "")
        for w in text.split():
            clean_w = w.lower().strip(".,!?:;\"'()[]{}")
            if len(clean_w) > 2 and clean_w not in COMBINED_STOPWORDS and not clean_w.startswith("["):
                all_words.append(clean_w)

    if not all_words:
        return []

    counter = Counter(all_words)
    return [{"word": w, "count": c} for w, c in counter.most_common(top_n)]


def compute_hashtags(tweets: List[Dict], top_n: int = 20) -> List[Dict]:
    """Return top-N hashtags found across all tweets."""
    all_tags: List[str] = []
    for t in tweets:
        all_tags.extend(t.get("hashtags", []))

    if not all_tags:
        return []

    counter = Counter(all_tags)
    return [{"tag": f"#{h}", "count": c} for h, c in counter.most_common(top_n)]


def generate_wordcloud(tweets: List[Dict]) -> str:
    """Build a professional word cloud from clean tweet texts and return base64 PNG data-URI."""
    words_list = []
    for t in tweets:
        text = t.get("clean_text", "")
        for w in text.split():
            clean_w = w.lower().strip(".,!?:;\"'()[]{}")
            if len(clean_w) > 2 and clean_w not in COMBINED_STOPWORDS and not clean_w.startswith("["):
                words_list.append(clean_w)

    text = " ".join(words_list)
    if not text.strip():
        return ""

    wc = WordCloud(
        width=900,
        height=420,
        background_color="white",
        stopwords=COMBINED_STOPWORDS,
        colormap="plasma",
        max_words=120,
        prefer_horizontal=0.85,
        min_font_size=10,
    ).generate(text)

    buf = io.BytesIO()
    wc.to_image().save(buf, format="PNG")
    buf.seek(0)
    encoded = base64.b64encode(buf.read()).decode("utf-8")
    return f"data:image/png;base64,{encoded}"
