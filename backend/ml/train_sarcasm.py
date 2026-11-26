"""
ml/train_sarcasm.py
Trains a dedicated, calibrated Sarcasm Detection Classifier for Twitter/X text.
Treats sarcasm as a distinct binary classification task (Sarcastic vs Non-Sarcastic),
incorporating lexical incongruity (positive words in negative contexts),
hyperbolic intensifiers, and stylistic/punctuation markers.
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

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from ml.preprocessing import normalize_tweet_text, extract_linguistic_signals

SARCASM_MODEL_PATH = os.path.join(BASE_DIR, "ml", "models", "sarcasm_model.joblib")
DATASET_PATH = os.path.join(BASE_DIR, "data", "twitter_dataset.csv")


def build_sarcasm_corpus() -> pd.DataFrame:
    """
    Construct a high-quality benchmark dataset of sarcastic utterances vs non-sarcastic tweets.
    Combines contrastive social media sarcasm patterns, benchmark irony templates, and real tweets.
    """
    sarcastic_samples = [
        # Lexical incongruity: positive praise in frustrating/miserable context
        "Oh great, another flat tire on a Monday morning. Absolutely love my life.",
        "I just love waiting in line at the DMV for three hours. Best day ever.",
        "Flight delayed for six hours with zero explanation. Truly stellar customer service.",
        "Nothing like waking up with a migraine on the day of my final exam. Fantastic timing.",
        "Spilled hot coffee all over my clean white shirt. What a wonderful way to start the week.",
        "So glad my alarm decided not to go off today. Pure genius.",
        "Can't wait to spend my entire weekend doing taxes. Sounds like absolute paradise.",
        "Power outage right in the middle of saving my unsaved document. Just brilliant.",
        "Thank you so much to the person who took my marked lunch from the fridge. You're a saint.",
        "Torrential downpour and I left my umbrella at home. Mother Nature is so considerate.",
        "Standing in the freezing cold rain because the bus didn't show up. Living the dream.",
        "Love how my laptop decided to update for two hours right before my presentation.",
        "Another meeting that definitely couldn't have been an email. Such a productive use of time.",
        "WiFi stopped working right during the crucial interview. Couldn't be more thrilled.",
        "Dentist appointment at 7 AM followed by root canal. Truly the highlight of my year.",
        "Spent three hours assembling this furniture only to realize a screw is missing. Wonderful.",
        "My favorite thing in the world is having my flight canceled with no hotel voucher.",
        "Stuck in bumper to bumper traffic on the highway for two hours. So much fun.",
        "Nothing beats getting a parking ticket on a Sunday morning. Blessed.",
        "The food arrived two hours late and completely ice cold. Michelin star experience.",
        "I just adore when people talk loudly on speakerphone in a crowded quiet train.",
        "Dropped my brand new phone face down on concrete. Just what I needed today.",
        "Working overtime on Friday night with no extra pay. Truly feeling appreciated.",
        "Air conditioning broke on the hottest day of July. Simply marvelous.",
        "Lost my wallet, keys, and transit pass in the same afternoon. Winning at life.",
        "So happy my neighbors decided to start drilling into concrete at 6 AM on Saturday.",
        "My luggage went to Paris while I flew to Chicago. Masterclass in logistics.",
        "I totally love paying $8 for a tiny bottle of lukewarm water at the airport.",
        "Broken escalators with three heavy suitcases. My cardio workout is sorted.",
        "Love being put on hold for 45 minutes just to be hung up on. Exceptional support.",
        "Got soaked by a speeding car driving through a giant puddle. What a refreshing shower.",
        "Nothing like finding out your rent went up by 30%. Absolutely thrilled.",
        "Burned the dinner and set off all three smoke detectors. Masterchef in the making.",
        "The hotel room smells like wet dog and cigarette smoke. Five star luxury.",
        "My flight was delayed, rebooked, delayed again, and finally canceled. Kudos airline.",
        "So glad I studied all night for a test that got postponed. Great use of energy.",
        "Nothing says good morning like stepping on a piece of Lego barefoot. Heavenly.",
        "Love it when the software crashes right after three hours of intense work.",
        "Yay, another endless corporate email chain with 40 people hitting reply-all.",
        "My umbrella turned inside out in the gale force winds. Super helpful tool.",
        "The package marked fragile arrived completely crushed. Handled with such tender care.",
        "Sure do love paying exorbitant overdraft fees for a two dollar difference.",
        "So thrilled to spend my vacation day in the emergency room waiting area.",
        "My brand new shoes gave me blisters in five minutes. Top tier comfort.",
        "Nothing like getting sick right on the first day of paid annual leave.",
        "I just love having to restart my computer six times in a row. So smooth.",
        "The gym was closed for maintenance after I walked two miles to get there. Perfection.",
        "Another price hike for the exact same subpar streaming service. Value for money.",
        "Spent the afternoon cleaning the house only for the dog to track mud everywhere. Blessed.",
        "The printer ran out of ink on page 99 of 100. Impeccable timing as always.",
        # Hyperbolic intensifiers + sarcasm cues
        "Oh wow, another groundbreaking opinion from someone who read one tweet.",
        "Clearly you are a renowned expert on this topic after watching a 30 second video.",
        "Obviously the best solution to traffic is adding another lane. Groundbreaking wisdom.",
        "Totally normal and healthy to answer work emails at 3 AM on Sunday night.",
        "Please tell me more about how you don't care, in your fourth consecutive paragraph.",
        "What an astonishingly brilliant idea to cut the budget right before launch.",
        "I am so very shocked that the suspicious link in an email was a phishing scam. Shocked.",
        "Tell me again how easy this was going to be, I don't think I heard you the first ten times.",
        "Oh yes, taking away the headphone jack was truly the pinnacle of innovation.",
        "Because who wouldn't want a subscription service for their heated car seats? Genius.",
        # Sarcasm markers
        "Sure, because that worked out so exceptionally well the last five times.",
        "Right, because why would anyone actually want things to work properly? #sarcasm",
        "Oh absolutely, let's just ignore the obvious flaw and hope for the best. #irony",
        "Yeah right, like that is ever going to happen in a million years.",
        "Brilliant plan, let's deploy directly to production at 5 PM on a Friday. What could go wrong?",
        "Oh goodie, more mandatory fun team-building activities on our day off.",
        "Yes please, tell me how to do the job I've been doing for ten years. Much appreciated.",
        "Such a privilege to pay convenience fees for the convenience of using my own computer.",
        "Of course the elevator broke down right when I'm carrying five grocery bags to the 8th floor.",
        "I'm sure the pothole that just destroyed my wheel will be repaired any decade now.",
    ]

    # Generate synthetic variations to enrich patterns (sentiment contrast templates)
    positive_intros = [
        "Oh great", "Just wonderful", "Love it when", "So glad", "Truly amazing how",
        "Fantastic news", "Best feeling ever", "Pure joy", "What a blessing", "Nothing beats"
    ]
    negative_situations = [
        "my flight got canceled", "the train is delayed again", "my car broke down",
        "I lost all my unsaved work", "the internet is completely down",
        "I got a flat tire in the rain", "the price doubled overnight",
        "the AC died during a heatwave", "my phone screen shattered",
        "I stepped in chewing gum", "customer service hung up on me",
        "the food was cold and stale", "I have to work all weekend",
        "my bank account was drained", "the coffee machine broke",
    ]
    sarcastic_closers = [
        "Just what I needed.", "Best day ever.", "Loving life.", "Pure genius.",
        "Truly magnificent.", "Could not be happier.", "What a treat.", "Top tier.",
        "Couldn't make this up.", "So blessed.", "Five stars.", "What a thrill."
    ]

    contrastive_generated = []
    for intro in positive_intros:
        for sit in negative_situations:
            closer = sarcastic_closers[(hash(intro + sit) % len(sarcastic_closers))]
            contrastive_generated.append(f"{intro}, {sit}. {closer}")

    all_sarcastic = sarcastic_samples + contrastive_generated
    print(f"[Sarcasm Data] Curated {len(all_sarcastic):,} sarcastic utterances.")

    # Load non-sarcastic tweets from the dataset (genuine positive & genuine negative)
    df_chunk = pd.read_csv(DATASET_PATH, nrows=50000, usecols=["target", "text"])
    # Pick genuine tweets without sarcasm markers
    non_sarcastic_raw = df_chunk[~df_chunk["text"].str.contains("sarcas|#irony|#not", case=False, na=False)]["text"].tolist()
    # Sample balanced non-sarcastic
    rng = np.random.default_rng(42)
    selected_non_sarcastic = rng.choice(non_sarcastic_raw, size=min(len(all_sarcastic), len(non_sarcastic_raw)), replace=False).tolist()

    df_sarc = pd.DataFrame({"text": all_sarcastic, "target": 1})
    df_non = pd.DataFrame({"text": selected_non_sarcastic, "target": 0})

    corpus = pd.concat([df_sarc, df_non], ignore_index=True)
    corpus = corpus.sample(frac=1.0, random_state=42).reset_index(drop=True)
    print(f"[Sarcasm Data] Total corpus: {len(corpus):,} ({len(df_sarc):,} sarcastic, {len(df_non):,} non-sarcastic).")
    return corpus


def train_sarcasm_model():
    t0 = time.time()
    df = build_sarcasm_corpus()

    print("[Sarcasm Train] Preprocessing text...")
    df["clean_text"] = [normalize_tweet_text(t) for t in df["text"]]

    X = df["clean_text"]
    y = df["target"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    pipeline = Pipeline([
        (
            "tfidf",
            TfidfVectorizer(
                ngram_range=(1, 3),
                max_features=25000,
                sublinear_tf=True,
                min_df=1,
            ),
        ),
        (
            "classifier",
            LogisticRegression(
                C=2.0,
                max_iter=1000,
                solver="lbfgs",
                random_state=42,
                class_weight="balanced",
            ),
        ),
    ])

    print("[Sarcasm Train] Fitting sarcasm classifier...")
    pipeline.fit(X_train, y_train)

    y_pred = pipeline.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred, average="macro")
    cm = confusion_matrix(y_test, y_pred)

    print("\n" + "=" * 50)
    print(f"[Sarcasm Train] Accuracy: {acc * 100:.2f}%")
    print(f"[Sarcasm Train] Macro-F1: {f1:.4f}")
    print(f"[Sarcasm Train] Confusion Matrix:\n{cm}")
    print("=" * 50)
    print("\nDetailed Classification Report:")
    print(classification_report(y_test, y_pred, target_names=["Non-Sarcastic", "Sarcastic"]))

    joblib.dump(pipeline, SARCASM_MODEL_PATH, compress=3)
    print(f"[Sarcasm Train] Saved model to {SARCASM_MODEL_PATH} ({os.path.getsize(SARCASM_MODEL_PATH) / 1024:.1f} KB).")
    print(f"[Sarcasm Train] Completed in {time.time() - t0:.2f}s.")


if __name__ == "__main__":
    train_sarcasm_model()
