"""
core/sentiment.py
Text preprocessing pipeline and VADER sentiment classification.
"""

import re
import string
from typing import Dict, Any

import nltk
from nltk.sentiment.vader import SentimentIntensityAnalyzer
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize

# ── Download required NLTK data (runs once) ─────────────────────────────────
def _ensure_nltk_resources():
    resources = [
        ("vader_lexicon", "sentiment/vader_lexicon"),
        ("stopwords", "corpora/stopwords"),
        ("punkt", "tokenizers/punkt"),
        ("punkt_tab", "tokenizers/punkt_tab"),
    ]
    for name, path in resources:
        try:
            nltk.data.find(path)
        except LookupError:
            nltk.download(name, quiet=True)

_ensure_nltk_resources()

# ── Initialise VADER once ────────────────────────────────────────────────────
_vader = SentimentIntensityAnalyzer()
_stop_words = set(stopwords.words("english"))


# ── Text Preprocessing ───────────────────────────────────────────────────────
def preprocess(text: str) -> str:
    """
    Clean a tweet string:
    1. Lowercase
    2. Remove URLs
    3. Remove @mentions and #hashtags symbols
    4. Remove punctuation and numbers
    5. Tokenise and remove stopwords
    6. Rejoin tokens
    """
    if not isinstance(text, str):
        return ""

    text = text.lower()
    text = re.sub(r"http\S+|www\S+", "", text)          # URLs
    text = re.sub(r"@\w+", "", text)                     # @mentions
    text = re.sub(r"#(\w+)", r"\1", text)                # keep hashtag words
    text = re.sub(r"[^a-z\s]", " ", text)               # punctuation / numbers
    text = re.sub(r"\s+", " ", text).strip()             # extra whitespace

    tokens = word_tokenize(text)
    tokens = [t for t in tokens if t not in _stop_words and len(t) > 2]
    return " ".join(tokens)


def extract_hashtags(text: str):
    """Return a list of hashtags found in the original tweet text."""
    if not isinstance(text, str):
        return []
    return re.findall(r"#(\w+)", text.lower())


# ── Sentiment Classification ─────────────────────────────────────────────────
def classify_sentiment(text: str) -> Dict[str, Any]:
    """
    Run VADER on the original (unprocessed) text and return:
    - label  : "positive" | "negative" | "neutral"
    - score  : compound score in [-1, +1]
    - scores : full VADER scores dict
    """
    if not isinstance(text, str) or not text.strip():
        return {"label": "neutral", "score": 0.0, "scores": {}}

    scores = _vader.polarity_scores(text)
    compound = round(scores["compound"], 4)

    if compound >= 0.05:
        label = "positive"
    elif compound <= -0.05:
        label = "negative"
    else:
        label = "neutral"

    return {
        "label": label,
        "score": compound,
        "scores": {
            "positive": round(scores["pos"], 4),
            "negative": round(scores["neg"], 4),
            "neutral": round(scores["neu"], 4),
        },
    }


def analyse_tweet(row: dict) -> dict:
    """
    Full pipeline for one tweet row.
    Accepts a dict with keys: tweet_id, username, text, retweets, likes, timestamp
    Returns augmented dict with sentiment fields.
    """
    original_text = row.get("text", "")
    clean = preprocess(original_text)
    sentiment = classify_sentiment(original_text)  # VADER on original
    hashtags = extract_hashtags(original_text)

    return {
        "tweet_id": row.get("tweet_id", ""),
        "username": row.get("username", ""),
        "text": original_text,
        "clean_text": clean,
        "retweets": int(row.get("retweets", 0)),
        "likes": int(row.get("likes", 0)),
        "timestamp": str(row.get("timestamp", "")),
        "hashtags": hashtags,
        "sentiment": sentiment["label"],
        "score": sentiment["score"],
        "sentiment_scores": sentiment["scores"],
    }
