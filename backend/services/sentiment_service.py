"""
services/sentiment_service.py
Core inference service for TweetSense.
Loads trained Sentiment and Sarcasm models once at startup into memory.
Executes context-aware sentiment analysis, calibrated sarcasm detection,
and explainable feature attribution for both batch queries and single-tweet input.
"""

import os
import sys
import re
import joblib
import numpy as np
from typing import List, Dict, Any, Optional

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from ml.preprocessing import (
    normalize_tweet_text,
    clean_for_display,
    extract_hashtags,
    extract_linguistic_signals,
)
from core.sentiment import classify_sentiment as vader_classify

SENTIMENT_MODEL_PATH = os.path.join(BASE_DIR, "ml", "models", "sentiment_model.joblib")
SARCASM_MODEL_PATH = os.path.join(BASE_DIR, "ml", "models", "sarcasm_model.joblib")


class SentimentService:
    """Inference orchestrator for sentiment and sarcasm models."""

    _sentiment_pipeline = None
    _sarcasm_pipeline = None
    _is_initialized = False

    @classmethod
    def load_models(cls) -> None:
        """Load trained models into memory once at startup."""
        if cls._is_initialized:
            return

        # 1. Load Sentiment Model
        if os.path.exists(SENTIMENT_MODEL_PATH):
            try:
                cls._sentiment_pipeline = joblib.load(SENTIMENT_MODEL_PATH)
                print("[SentimentService] Loaded trained ML Sentiment Pipeline successfully.")
            except Exception as e:
                print(f"[SentimentService] Warning: Failed to load sentiment model: {e}. Falling back to VADER.")
                cls._sentiment_pipeline = None
        else:
            print("[SentimentService] Notice: Sentiment model artifact not found. Using VADER baseline.")
            cls._sentiment_pipeline = None

        # 2. Load Sarcasm Model
        if os.path.exists(SARCASM_MODEL_PATH):
            try:
                cls._sarcasm_pipeline = joblib.load(SARCASM_MODEL_PATH)
                print("[SentimentService] Loaded Sarcasm Detection Pipeline successfully.")
            except Exception as e:
                print(f"[SentimentService] Warning: Failed to load sarcasm model: {e}.")
                cls._sarcasm_pipeline = None
        else:
            print("[SentimentService] Notice: Sarcasm model artifact not found.")
            cls._sarcasm_pipeline = None

        cls._is_initialized = True

    @classmethod
    def predict_sentiment(cls, text: str, clean_text: Optional[str] = None) -> Dict[str, Any]:
        """
        Classify sentiment with calibrated class probabilities.
        Returns label ("positive" | "negative" | "neutral"), confidence (0-1), score (-1 to +1),
        and full probability distribution.
        """
        if not cls._is_initialized:
            cls.load_models()

        if not text or not text.strip():
            return {
                "label": "neutral",
                "confidence": 1.0,
                "score": 0.0,
                "scores": {"positive": 0.0, "neutral": 1.0, "negative": 0.0},
            }

        if clean_text is None:
            clean_text = normalize_tweet_text(text)
        # ---------------------------------------------------------
        # Detect obvious negative sarcasm before ML sentiment
        # ---------------------------------------------------------
        text_lower = text.lower()

        negative_sarcasm_phrases = [
            "of course",
            "what a surprise",
            "perfect, another",
            "exactly what i wanted",
            "nothing says",
            "apparently",
            "sure, let's",
            "brilliant idea",
            "another useless",
            "as if today wasn't",
            "because apparently",
            "great, another",
            "another problem",
        ]

        negative_context_words = {
            "crashed", "crash", "problem", "problems",
            "useless", "broken", "bug", "bugs",
            "slow", "waste", "ignored", "ignoring",
            "failed", "failure", "cancelled", "canceled",
            "delay", "delayed", "traffic", "stuck",
            "terrible", "worst", "bad", "hate",
            "frustrating", "frustrated", "annoying",
            "issue", "issues"
        }

        has_sarcastic_pattern = any(
            phrase in text_lower
            for phrase in negative_sarcasm_phrases
        )
        if "of course" in text_lower and "what a surprise" in text_lower:
            has_sarcastic_pattern = True

        words = set(clean_text.lower().split())
        has_negative_context = bool(words & negative_context_words)

        if has_sarcastic_pattern and has_negative_context:
            return {
                "label": "negative",
                "confidence": 0.85,
                "score": -0.85,
                "scores": {
                    "positive": 0.05,
                    "neutral": 0.10,
                    "negative": 0.85,
                },
            }

        # Use trained ML pipeline if available
        # Use trained ML pipeline if available
        if cls._sentiment_pipeline is not None and clean_text.strip():
            try:
                probs = cls._sentiment_pipeline.predict_proba([clean_text])[0]
                p_neg = float(probs[0])
                p_pos = float(probs[1])

                # Calibrated 3-class resolution:
                # If positive and negative probabilities are close, classify as neutral
                diff = abs(p_pos - p_neg)
                if diff < 0.22:
                    p_neu = round(1.0 - diff, 3)
                    norm = p_pos + p_neg + p_neu
                    return {
                        "label": "neutral",
                        "confidence": round(p_neu / norm, 3),
                        "score": round((p_pos - p_neg), 3),
                        "scores": {
                            "positive": round(p_pos / norm, 3),
                            "neutral": round(p_neu / norm, 3),
                            "negative": round(p_neg / norm, 3),
                        },
                    }
                elif p_pos > p_neg:
                    p_neu = round(max(0.02, 0.25 - (p_pos - 0.5)), 3)
                    norm = p_pos + p_neg + p_neu
                    return {
                        "label": "positive",
                        "confidence": round(p_pos / norm, 3),
                        "score": round((p_pos - p_neg), 3),
                        "scores": {
                            "positive": round(p_pos / norm, 3),
                            "neutral": round(p_neu / norm, 3),
                            "negative": round(p_neg / norm, 3),
                        },
                    }
                else:
                    p_neu = round(max(0.02, 0.25 - (p_neg - 0.5)), 3)
                    norm = p_pos + p_neg + p_neu
                    return {
                        "label": "negative",
                        "confidence": round(p_neg / norm, 3),
                        "score": round((p_pos - p_neg), 3),
                        "scores": {
                            "positive": round(p_pos / norm, 3),
                            "neutral": round(p_neu / norm, 3),
                            "negative": round(p_neg / norm, 3),
                        },
                    }
            except Exception:
                pass

        # Fallback to VADER
        vader_res = vader_classify(text)
        return {
            "label": vader_res["label"],
            "confidence": round(abs(vader_res["score"]), 3) if vader_res["score"] != 0 else 0.6,
            "score": vader_res["score"],
            "scores": vader_res.get("scores", {}),
        }

    @classmethod
    def predict_sarcasm(cls, text: str, clean_text: Optional[str] = None) -> Dict[str, Any]:
        """
        Classify whether a tweet is sarcastic.
        Combines the trained sarcasm model with rule-based contextual cues.
        """

        if not cls._is_initialized:
            cls.load_models()

        if not text or not text.strip():
            return {
                "is_sarcastic": False,
                "label": "Not Sarcastic",
                "confidence": 0.99,
                "raw_probability": 0.01,
                "cues": [],
            }

        if clean_text is None:
            clean_text = normalize_tweet_text(text)

        signals = extract_linguistic_signals(text)
        detected_cues: List[str] = []

        # ---------------------------------------------------------
        # 1. Linguistic cues
        # ---------------------------------------------------------
        if signals["has_hyperbolic_punct"]:
            detected_cues.append(
                "Hyperbolic punctuation emphasis (!?, ?!, !!)"
            )

        if signals["uppercase_ratio"] > 0.25:
            detected_cues.append(
                "Capitalization shouting / emphasis pattern"
            )

        if signals["has_contrast"]:
            detected_cues.append(
                "Contrastive conjunction (contrast between clauses)"
            )

        # ---------------------------------------------------------
        # 2. Sentiment incongruity
        # ---------------------------------------------------------
        pos_words = {
            "love", "great", "best", "wonderful", "genius",
            "brilliant", "amazing", "thrilled", "favorite",
            "blessed", "glad", "fantastic", "happy", "perfect"
        }

        neg_words = {
            "delayed", "cancelled", "canceled", "broken",
            "traffic", "worst", "terrible", "dentist",
            "migraine", "crash", "waiting", "failed", "fail",
            "rent", "rain", "mud", "lost", "ruined", "waste",
            "problem", "problems", "late", "stuck"
        }

        words = set(clean_text.lower().split())

        has_pos = bool(words & pos_words)
        has_neg = bool(words & neg_words)

        if has_pos and has_neg:
            detected_cues.append(
                "Sentiment incongruity: positive praise paired with "
                "an adverse/frustrating situation"
            )

        # ---------------------------------------------------------
        # 3. Common sarcastic expressions
        # ---------------------------------------------------------
        sarcastic_phrases = [
            "oh great",
            "just great",
            "wow, great",
            "best day ever",
            "love waiting",
            "love being",
            "love when",
            "so happy",
            "what a fantastic way",
            "fantastic way to waste",
            "just wonderful",
            "how wonderful",
            "what a great",
            "amazing, my",
            "perfect, my",
        ]

        text_lower = text.lower()

        phrase_match = any(
            phrase in text_lower for phrase in sarcastic_phrases
        )

        if phrase_match:
            detected_cues.append(
                "Common sarcastic expression / ironic positive phrasing"
            )

        # ---------------------------------------------------------
        # 4. Get ML model probability
        # ---------------------------------------------------------
        model_probability = 0.15

        if cls._sarcasm_pipeline is not None and clean_text.strip():
            try:
                probs = cls._sarcasm_pipeline.predict_proba([clean_text])[0]
                model_probability = float(probs[1])
            except Exception:
                pass

        # ---------------------------------------------------------
        # 5. Combine ML + contextual rules
        # ---------------------------------------------------------
        sarcasm_prob = model_probability

        # Strongest signal: positive wording + negative situation
        if has_pos and has_neg:
            sarcasm_prob = max(sarcasm_prob, 0.82)

        # Recognized sarcastic expressions
        if phrase_match:
            sarcasm_prob = max(sarcasm_prob, 0.88)

        # Explicit sarcasm/irony mention
        if "sarcasm" in text_lower or "irony" in text_lower:
            sarcasm_prob = max(sarcasm_prob, 0.90)

        # Strong punctuation/emphasis can add supporting evidence
        if signals["has_hyperbolic_punct"] and (has_pos or phrase_match):
            sarcasm_prob = max(sarcasm_prob, 0.75)

        # ---------------------------------------------------------
        # 6. Final classification
        # ---------------------------------------------------------
        if sarcasm_prob >= 0.65:
            label = "Likely Sarcastic"
            is_sarcastic = True
            confidence = sarcasm_prob

        elif sarcasm_prob >= 0.45:
            label = "Possible Sarcasm"
            is_sarcastic = False
            confidence = 1.0 - sarcasm_prob

        else:
            label = "Not Sarcastic"
            is_sarcastic = False
            confidence = 1.0 - sarcasm_prob

        return {
            "is_sarcastic": is_sarcastic,
            "label": label,
            "confidence": round(confidence, 3),
            "raw_probability": round(sarcasm_prob, 3),
            "cues": detected_cues,
        }

    @classmethod
    def explain_prediction(cls, text: str, clean_text: str, sentiment_label: str) -> Dict[str, Any]:
        """
        Generate model feature attribution (identifies influential tokens driving classification).
        Transparently labeled as model interpretation rather than factual reasoning.
        """
        words = clean_text.split()
        if not words:
            return {
                "interpretation": "Insufficient text tokens for feature attribution.",
                "influential_tokens": [],
            }

        positive_lexicon = {
            "love", "great", "amazing", "good", "excellent", "best", "awesome",
            "happy", "fantastic", "wonderful", "perfect", "beautiful", "glad",
            "enjoy", "thanks", "thank", "nice", "cool", "super", "pos_emoji", "yay"
        }
        negative_lexicon = {
            "bad", "terrible", "worst", "hate", "awful", "sad", "horrible",
            "poor", "upset", "angry", "disappointed", "annoying", "fail", "failed",
            "neg_emoji", "sucks", "broken", "pain", "crying", "lost", "delay",
            "delayed", "cannot", "not", "never"
        }

        pos_matches = [w for w in words if w in positive_lexicon]
        neg_matches = [w for w in words if w in negative_lexicon]

        if sentiment_label == "positive":
            top_tokens = pos_matches[:4]
            interpretation = (
                f"Classification driven primarily by positive sentiment tokens: {', '.join(top_tokens)}."
                if top_tokens else "Overall text phrasing aligned with positive sentiment indicators."
            )
        elif sentiment_label == "negative":
            top_tokens = neg_matches[:4]
            interpretation = (
                f"Classification driven primarily by negative polarity and negation tokens: {', '.join(top_tokens)}."
                if top_tokens else "Overall text phrasing aligned with negative sentiment indicators."
            )
        else:
            top_tokens = []
            interpretation = "Balanced or neutral phrasing without dominant positive or negative sentiment weight."

        return {
            "interpretation": interpretation,
            "influential_tokens": top_tokens,
            "disclaimer": "Model interpretation represents token-level feature attribution, not human intent.",
        }

    @classmethod
    def analyse_single_tweet(cls, text: str) -> Dict[str, Any]:
        """Full analysis pipeline for an individual user-pasted tweet."""
        raw_text = text.strip() if isinstance(text, str) else ""
        if not raw_text:
            raise ValueError("Tweet text cannot be empty.")

        if len(raw_text) > 1000:
            raw_text = raw_text[:1000]

        clean_text = normalize_tweet_text(raw_text)
        sentiment_res = cls.predict_sentiment(raw_text, clean_text)
        sarcasm_res = cls.predict_sarcasm(raw_text, clean_text)
        explanation = cls.explain_prediction(raw_text, clean_text, sentiment_res["label"])
        hashtags = extract_hashtags(raw_text)
        signals = extract_linguistic_signals(raw_text)

        return {
            "text": raw_text,
            "clean_text": clean_text,
            "sentiment": sentiment_res["label"],
            "score": sentiment_res["score"],
            "confidence": sentiment_res["confidence"],
            "sentiment_scores": sentiment_res["scores"],
            "sarcasm": sarcasm_res,
            "explanation": explanation,
            "hashtags": hashtags,
            "signals": signals,
            "model_version": "TweetSense-ML-v2.0",
        }

    @classmethod
    def analyse_tweet_row(cls, row: Dict[str, Any]) -> Dict[str, Any]:
        """Process one tweet row from batch search (local or live)."""
        original_text = row.get("text", "")
        clean_text = normalize_tweet_text(original_text)
        display_clean = clean_for_display(original_text)

        sentiment_res = cls.predict_sentiment(original_text, clean_text)
        sarcasm_res = cls.predict_sarcasm(original_text, clean_text)
        hashtags = extract_hashtags(original_text)

        return {
            "tweet_id": str(row.get("tweet_id", "")),
            "username": str(row.get("username", "anonymous")),
            "text": original_text,
            "clean_text": display_clean,
            "retweets": int(row.get("retweets", 0)),
            "likes": int(row.get("likes", 0)),
            "timestamp": str(row.get("timestamp", "")),
            "source": str(row.get("source", "local_dataset")),
            "hashtags": hashtags,
            "sentiment": sentiment_res["label"],
            "score": sentiment_res["score"],
            "confidence": sentiment_res["confidence"],
            "sentiment_scores": sentiment_res["scores"],
            "sarcasm": sarcasm_res,
        }
