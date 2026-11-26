"""
ml/train_sentiment.py
Trains the calibrated context-aware sentiment classifier on Twitter data.
Uses context-preserving preprocessing + sublinear N-gram TF-IDF + Logistic Regression.
Evaluates on a held-out test split and exports the model artifact.
"""

import os
import sys
import time
import joblib
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.metrics import classification_report, accuracy_score, f1_score, confusion_matrix

# Ensure backend root is on sys.path
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from ml.preprocessing import normalize_tweet_text

DATASET_PATH = os.path.join(BASE_DIR, "data", "twitter_dataset.csv")
MODEL_OUTPUT_PATH = os.path.join(BASE_DIR, "ml", "models", "sentiment_model.joblib")
TEST_SPLIT_PATH = os.path.join(BASE_DIR, "ml", "models", "test_split.csv")


def load_balanced_data(dataset_path: str, n_samples_per_class: int = 30000) -> pd.DataFrame:
    """Load a balanced sample from the Twitter dataset."""
    print(f"[Train] Reading {n_samples_per_class:,} negative samples from beginning of {dataset_path}...")
    df_neg = pd.read_csv(dataset_path, nrows=n_samples_per_class, usecols=["target", "text"])
    df_neg["target"] = 0

    print(f"[Train] Reading {n_samples_per_class:,} positive samples from offset 800,001...")
    # Read column header first
    header_cols = pd.read_csv(dataset_path, nrows=1).columns.tolist()
    df_pos = pd.read_csv(
        dataset_path,
        skiprows=800001,
        nrows=n_samples_per_class,
        header=None,
        names=header_cols,
        usecols=["target", "text"],
    )
    df_pos["target"] = 1

    combined = pd.concat([df_neg, df_pos], ignore_index=True)
    combined = combined.sample(frac=1.0, random_state=42).reset_index(drop=True)
    print(f"[Train] Prepared {len(combined):,} balanced samples ({len(df_neg):,} neg, {len(df_pos):,} pos).")
    return combined


def train():
    t0 = time.time()
    df = load_balanced_data(DATASET_PATH, n_samples_per_class=30000)
    
    print("[Train] Preprocessing text with context-preserving normalizer...")
    df["clean_text"] = [normalize_tweet_text(t) for t in df["text"]]
    
    X = df["clean_text"]
    y = df["target"]
    
    # Stratified 80/20 train/test split
    X_train, X_test, y_train, y_test, raw_train, raw_test = train_test_split(
        X, y, df["text"], test_size=0.2, random_state=42, stratify=y
    )
    print(f"[Train] Train set: {len(X_train):,} samples | Test set: {len(X_test):,} samples.")
    
    # Build ML pipeline with unigrams, bigrams, and sublinear TF scaling
    pipeline = Pipeline([
        (
            "tfidf",
            TfidfVectorizer(
                ngram_range=(1, 2),
                max_features=45000,
                sublinear_tf=True,
                min_df=2,
                strip_accents="unicode",
            ),
        ),
        (
            "classifier",
            LogisticRegression(
                C=1.5,
                max_iter=1000,
                solver="lbfgs",
                random_state=42,
                class_weight="balanced",
            ),
        ),
    ])
    
    print("[Train] Fitting model pipeline...")
    t_fit = time.time()
    pipeline.fit(X_train, y_train)
    print(f"[Train] Model trained in {time.time() - t_fit:.2f}s.")
    
    # Evaluate on held-out test split
    y_pred = pipeline.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred, average="macro")
    cm = confusion_matrix(y_test, y_pred)
    
    print("\n" + "=" * 50)
    print(f"[Train] Test Set Accuracy: {acc * 100:.2f}%")
    print(f"[Train] Test Set Macro-F1: {f1:.4f}")
    print(f"[Train] Confusion Matrix:\n{cm}")
    print("=" * 50)
    print("\nDetailed Classification Report:")
    print(classification_report(y_test, y_pred, target_names=["Negative", "Positive"]))
    
    # Save model artifact
    joblib.dump(pipeline, MODEL_OUTPUT_PATH, compress=3)
    print(f"[Train] Exported trained model to {MODEL_OUTPUT_PATH} (size: {os.path.getsize(MODEL_OUTPUT_PATH) / 1024 / 1024:.2f} MB).")
    
    # Save test split for unified evaluation suite
    test_df = pd.DataFrame({
        "raw_text": raw_test.values,
        "clean_text": X_test.values,
        "target": y_test.values,
        "pred": y_pred,
    })
    test_df.to_csv(TEST_SPLIT_PATH, index=False)
    print(f"[Train] Saved test split to {TEST_SPLIT_PATH}.")
    print(f"[Train] Total training pipeline completed in {time.time() - t0:.2f}s.")


if __name__ == "__main__":
    train()
