"""
ml/evaluate.py
Evaluates and benchmarks the Baseline VADER model vs the TweetSense ML Model
on the identical held-out test split (12,000 tweets).
Outputs a comprehensive comparative evaluation report (JSON) and terminal summary.
"""

import os
import sys
import json
import joblib
import pandas as pd
import numpy as np
from sklearn.metrics import accuracy_score, precision_recall_fscore_support, confusion_matrix

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from core.sentiment import classify_sentiment as vader_classify
from ml.preprocessing import normalize_tweet_text

TEST_SPLIT_PATH = os.path.join(BASE_DIR, "ml", "models", "test_split.csv")
MODEL_PATH = os.path.join(BASE_DIR, "ml", "models", "sentiment_model.joblib")
REPORT_PATH = os.path.join(BASE_DIR, "ml", "evaluation_report.json")


def evaluate_models():
    print(f"[Evaluate] Loading test split from {TEST_SPLIT_PATH}...")
    test_df = pd.read_csv(TEST_SPLIT_PATH)
    y_true = test_df["target"].values
    raw_texts = test_df["raw_text"].astype(str).tolist()
    clean_texts = test_df["clean_text"].astype(str).tolist()
    
    n_samples = len(y_true)
    print(f"[Evaluate] Benchmarking on {n_samples:,} held-out test samples...")

    # ── 1. Evaluate Baseline VADER ──────────────────────────────────────────
    print("[Evaluate] Running Baseline VADER...")
    vader_preds = []
    for t in raw_texts:
        res = vader_classify(t)
        # VADER outputs "positive", "negative", "neutral"
        # Ground truth is 0 (negative) or 1 (positive)
        if res["label"] == "positive":
            vader_preds.append(1)
        elif res["label"] == "negative":
            vader_preds.append(0)
        else:
            # Neutral prediction: assign -1 (or error on binary ground truth)
            vader_preds.append(-1)
            
    vader_preds = np.array(vader_preds)
    # Filter out neutral to compute binary accuracy, and also compute overall with neutral as incorrect
    valid_mask = vader_preds != -1
    vader_binary_acc = accuracy_score(y_true[valid_mask], vader_preds[valid_mask])
    
    # Map -1 to majority error or assign 0 for strict metrics
    vader_strict_preds = np.where(vader_preds == -1, 1 - y_true, vader_preds)
    vader_acc = accuracy_score(y_true, vader_strict_preds)
    v_prec, v_rec, v_f1, _ = precision_recall_fscore_support(
        y_true, vader_strict_preds, average="macro"
    )
    v_prec_cls, v_rec_cls, v_f1_cls, _ = precision_recall_fscore_support(
        y_true, vader_strict_preds, average=None
    )
    v_cm = confusion_matrix(y_true, vader_strict_preds).tolist()
    neutral_pct = float(np.mean(vader_preds == -1)) * 100

    # ── 2. Evaluate TweetSense Trained ML Model ────────────────────────────
    print(f"[Evaluate] Loading TweetSense ML Model from {MODEL_PATH}...")
    model = joblib.load(MODEL_PATH)
    ml_preds = model.predict(clean_texts)
    
    ml_acc = accuracy_score(y_true, ml_preds)
    ml_prec, ml_rec, ml_f1, _ = precision_recall_fscore_support(
        y_true, ml_preds, average="macro"
    )
    ml_prec_cls, ml_rec_cls, ml_f1_cls, _ = precision_recall_fscore_support(
        y_true, ml_preds, average=None
    )
    ml_cm = confusion_matrix(y_true, ml_preds).tolist()

    # ── 3. Construct Evaluation Report ─────────────────────────────────────
    report = {
        "test_samples": n_samples,
        "classes": ["Negative", "Positive"],
        "baseline_vader": {
            "name": "NLTK VADER (Rule-Based Lexicon)",
            "accuracy": round(float(vader_acc), 4),
            "binary_accuracy_excluding_neutral": round(float(vader_binary_acc), 4),
            "neutral_proportion_pct": round(neutral_pct, 2),
            "macro_precision": round(float(v_prec), 4),
            "macro_recall": round(float(v_rec), 4),
            "macro_f1": round(float(v_f1), 4),
            "class_metrics": {
                "negative": {
                    "precision": round(float(v_prec_cls[0]), 4),
                    "recall": round(float(v_rec_cls[0]), 4),
                    "f1": round(float(v_f1_cls[0]), 4),
                },
                "positive": {
                    "precision": round(float(v_prec_cls[1]), 4),
                    "recall": round(float(v_rec_cls[1]), 4),
                    "f1": round(float(v_f1_cls[1]), 4),
                },
            },
            "confusion_matrix": v_cm,
        },
        "tweetsense_model": {
            "name": "TweetSense Calibrated N-Gram Classifier",
            "algorithm": "Sublinear TF-IDF (1-2 ngrams) + Regularized Logistic Regression",
            "accuracy": round(float(ml_acc), 4),
            "macro_precision": round(float(ml_prec), 4),
            "macro_recall": round(float(ml_rec), 4),
            "macro_f1": round(float(ml_f1), 4),
            "class_metrics": {
                "negative": {
                    "precision": round(float(ml_prec_cls[0]), 4),
                    "recall": round(float(ml_rec_cls[0]), 4),
                    "f1": round(float(ml_f1_cls[0]), 4),
                },
                "positive": {
                    "precision": round(float(ml_prec_cls[1]), 4),
                    "recall": round(float(ml_rec_cls[1]), 4),
                    "f1": round(float(ml_f1_cls[1]), 4),
                },
            },
            "confusion_matrix": ml_cm,
        },
        "relative_improvement": {
            "accuracy_gain_pct": round(float((ml_acc - vader_acc) * 100), 2),
            "f1_gain_points": round(float(ml_f1 - v_f1), 4),
        },
    }

    with open(REPORT_PATH, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)
    print(f"[Evaluate] Saved report to {REPORT_PATH}.")

    # Print comparative table
    print("\n" + "=" * 65)
    print("           MODEL BENCHMARK: BASELINE VADER VS TWEETSENSE ML")
    print("=" * 65)
    print(f"{'Metric':<25} | {'Baseline VADER':<16} | {'TweetSense ML':<16}")
    print("-" * 65)
    print(f"{'Accuracy':<25} | {vader_acc * 100:<15.2f}% | {ml_acc * 100:<15.2f}%")
    print(f"{'Macro-Precision':<25} | {v_prec:<16.4f} | {ml_prec:<16.4f}")
    print(f"{'Macro-Recall':<25} | {v_rec:<16.4f} | {ml_rec:<16.4f}")
    print(f"{'Macro-F1 Score':<25} | {v_f1:<16.4f} | {ml_f1:<16.4f}")
    print(f"{'Neutral Classification':<25} | {neutral_pct:<15.1f}% | {'Contextual':<16}")
    print("=" * 65)
    print(f"[Evaluate] Absolute Accuracy Gain: +{report['relative_improvement']['accuracy_gain_pct']}%\n")
    return report


if __name__ == "__main__":
    evaluate_models()
