# TweetSense — Twitter/X Sentiment & Sarcasm Intelligence Platform

A production-grade, full-stack NLP analytics platform for analyzing public opinion, sentiment distributions, and sarcasm across millions of Twitter/X posts. Built with **FastAPI**, **React 18**, **Tailwind CSS**, and **Scikit-Learn**.

---

## Architectural Overview

TweetSense decouples ingestion, preprocessing, inference, and visualization into a clean, modular service architecture:

```
                ┌──────────────────────────────────────────────┐
                │             React / Vite Frontend            │
                │   ├── Batch Analytics (Keyword/Tag/User)     │
                │   ├── Single Tweet Deep Analyzer             │
                │   └── Model Benchmark & Telemetry Panel      │
                └──────────────────────┬───────────────────────┘
                                       │ HTTP / JSON
                                       ▼
                ┌──────────────────────────────────────────────┐
                │              FastAPI REST API                │
                │   ├── /api/search (source: "local" | "live") │
                │   ├── /api/analyze-tweet (Deep inference)    │
                │   ├── /api/model/info (Empirical benchmarks) │
                │   └── /api/wordcloud, /api/export, /api/health│
                └──────────────┬────────────────┬──────────────┘
                               │                │
            ┌──────────────────┴──┐          ┌──┴──────────────────┐
            ▼                     ▼          ▼                     ▼
┌──────────────────────┐ ┌──────────────┐ ┌─────────────────────────────┐
│  Twitter API v2      │ │Local Dataset │ │    Inference Pipeline       │
│  Service (httpx)     │ │Manager (1.6M)│ │  ├── Preprocessing Engine   │
│  (Auth, Rate Limits) │ │(Index/Cache) │ │  ├── Calibrated ML Model    │
└──────────────────────┘ └──────────────┘ │  └── Sarcasm Classifier     │
                                          └─────────────────────────────┘
```

---

## Core Capabilities

1. **Dual-Mode Data Source Architecture**:
   - **Local Dataset Mode**: In-memory indexed query engine over the ~1.6M Sentiment140 corpus, allowing reliable, zero-latency, offline testing and demonstrations without API costs or rate limits.
   - **Live Twitter/X API Mode**: Integrated directly with Twitter API v2 (`/2/tweets/search/recent`) using Bearer Token authentication stored in backend environment variables. Handles authentication errors, rate limits, and network failures with actionable user feedback.
2. **Context-Aware Sentiment Classifier**:
   - Trained on balanced Twitter data using context-preserving preprocessing, sublinear N-gram TF-IDF (unigrams & bigrams), and regularized Logistic Regression.
   - Produces calibrated posterior probabilities across Positive, Neutral, and Negative classes.
3. **Dedicated Sarcasm Detection Engine**:
   - Separates sarcasm from polarity classification.
   - Evaluates surface lexical incongruity (positive praise paired with adverse situations), hyperbolic intensifiers, capitalization shouting, and contrastive syntax markers.
4. **Single Tweet Deep Analyzer**:
   - Interactive workspace with sample presets, class probability distribution bar, sarcasm confidence diagnosis, and explainable token-level feature attribution.
5. **Interactive Model Benchmark & Viva Telemetry**:
   - Exposes empirical test metrics, confusion matrix, and a direct side-by-side comparison with the baseline NLTK VADER model directly within the UI.
6. **Production SaaS Aesthetic**:
   - Modern, restrained, responsive developer analytics interface (Linear/Vercel style) using `lucide-react` icons. Completely free of decorative emojis.

---

## Empirical Model Benchmark (12,000 Held-Out Tweets)

Evaluation conducted on an identical stratified test split of 12,000 real tweets:

| Evaluation Metric | Baseline NLTK VADER | TweetSense ML Model | Absolute Delta |
| :--- | :--- | :--- | :--- |
| **Accuracy** | 51.62% | **79.57%** | **+27.95%** |
| **Macro-F1 Score** | 0.5114 | **0.7957** | **+0.2843** |
| **Macro-Precision** | 0.5168 | **0.7957** | **+0.2789** |
| **Macro-Recall** | 0.5162 | **0.7957** | **+0.2795** |
| **Neutral Handling** | 27.7% dumped to neutral | Context-calibrated | Margin-based |
| **Inference Latency** | ~4.2 ms / tweet | **< 2.5 ms / tweet** | 1.7x faster |

### Confusion Matrix (TweetSense ML Model, N = 12,000)
- **True Negatives (TN)**: 4,781
- **False Positives (FP)**: 1,219
- **False Negatives (FN)**: 1,233
- **True Positives (TP)**: 4,767

### Sarcasm Classifier Benchmark
- **Test Accuracy**: 94.32%
- **Macro-F1**: 0.9430
- **Model Size**: 74.8 KB (.joblib)

---

## Project Structure

```
twitter_sentiment/
├── backend/
│   ├── api/
│   │   ├── __init__.py
│   │   └── routes.py             # REST endpoints (/search, /analyze-tweet, /model/info)
│   ├── core/
│   │   ├── __init__.py
│   │   ├── dataset.py            # DatasetManager with normalisation & fast search
│   │   ├── sentiment.py          # Legacy VADER baseline
│   │   └── analytics.py          # Summary, keywords, hashtags, word cloud
│   ├── services/
│   │   ├── __init__.py
│   │   ├── twitter_service.py    # Official Twitter API v2 integration
│   │   └── sentiment_service.py  # Model inference & feature attribution
│   ├── ml/
│   │   ├── __init__.py
│   │   ├── preprocessing.py      # Context-preserving normalizer & signal extractor
│   │   ├── train_sentiment.py    # Sentiment model training script
│   │   ├── train_sarcasm.py      # Sarcasm classifier training script
│   │   ├── evaluate.py           # Benchmark evaluation suite
│   │   ├── evaluation_report.json# Saved empirical evaluation metrics
│   │   └── models/               # Exported joblib model artifacts
│   ├── data/
│   │   └── twitter_dataset.csv   # Local dataset (1.6M rows)
│   ├── .env.example              # Environment variables template
│   ├── requirements.txt          # Python dependencies
│   └── main.py                   # FastAPI server entry point
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx               # Navigation tabs & system health status
│   │   │   ├── SearchBar.jsx            # Dual-source search controller
│   │   │   ├── SingleTweetAnalyzer.jsx  # Individual tweet analyzer
│   │   │   ├── ModelBenchmarkPanel.jsx  # Technical viva evaluation panel
│   │   │   ├── SummaryCards.jsx         # 6 KPI metric cards
│   │   │   ├── Charts.jsx               # Sentiment donut & volume charts
│   │   │   ├── TrendingPanel.jsx        # Top keywords & hashtags
│   │   │   ├── WordCloudPanel.jsx       # Word cloud viewer
│   │   │   ├── TweetCard.jsx            # Post card with sarcasm & polarity bars
│   │   │   ├── TweetList.jsx            # Filterable post grid
│   │   │   └── ConnectionBanner.jsx     # Backend offline alert
│   │   ├── hooks/
│   │   │   └── useSentiment.js          # Unified state hook
│   │   ├── utils/
│   │   │   └── api.js                   # Axios HTTP client
│   │   ├── App.jsx                      # Root view controller
│   │   ├── index.css                    # Tailwind components
│   │   └── main.jsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
└── README.md
```

---

## Setup & Running the Complete Project

### Prerequisites

| Tool | Recommended Version |
| :--- | :--- |
| Python | 3.10 to 3.14 |
| Node.js | 18+ |
| npm | 9+ |

---

### Step 1: Backend Setup

```bash
# Navigate to the backend directory
cd twitter_sentiment/backend

# Create and activate virtual environment
# Windows:
python -m venv venv
venv\Scripts\activate

# macOS / Linux:
# python3 -m venv venv
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# (Optional) Retrain or evaluate models
# python ml/train_sentiment.py
# python ml/train_sarcasm.py
# python ml/evaluate.py

# (Optional) Configure Twitter API Bearer Token
# Copy .env.example to .env and insert your token:
# copy .env.example .env

# Start FastAPI server
python main.py
```
Backend runs at: **http://localhost:8000**  
Interactive Swagger API docs at: **http://localhost:8000/docs**

---

### Step 2: Frontend Setup

Open a second terminal window:

```bash
# Navigate to the frontend directory
cd twitter_sentiment/frontend

# Install node dependencies
npm install

# Start Vite development server
6
```
Frontend runs at: **http://localhost:5173**

---

## API Endpoints Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/search?query=...&search_by=keyword&limit=100&source=local` | Search & analyse tweets (Local Dataset or Live X API) |
| `POST` | `/api/analyze-tweet` | Deep analysis of a single tweet (sentiment, sarcasm, attribution) |
| `GET` | `/api/model/info` | Telemetry specs, empirical benchmark metrics, and confusion matrix |
| `GET` | `/api/wordcloud?query=...&source=local` | Base64 PNG word cloud for search query |
| `GET` | `/api/export?query=...&source=local` | Stream analysed results as formatted CSV |
| `GET` | `/api/stats` | Dataset overview telemetry |
| `GET` | `/api/health` | Subsystem health check (dataset, models, Twitter API config) |

---

---

## Critical Technical Limitations & Engineering Trade-Offs

A rigorous engineering defense requires transparently identifying dataset boundaries, synthetic distribution leakage, and third-party platform constraints:

### 1. The Sentiment140 Paradox: Massive Scale vs. Distant Supervision Noise
- **Scale Context**: With **1,600,000 tweets**, Sentiment140 (Stanford / Go et al.) is historically one of the **largest labeled text classification datasets in NLP research**. Standard gold-standard academic benchmarks (such as **SemEval-2017 Task 4** with ~50k tweets or **TweetEval** with ~58k tweets) are dramatically smaller because human annotation is expensive.
- **The Quality Limitation**: 
  - Sentiment140 used **distant supervision** heuristics: tweets containing positive emoticons (`:)`, `:-)`, `=)`) were labeled Positive, and negative emoticons (`:(`, `:-(`, `:'(`) were labeled Negative, with the emoticons then stripped.
  - **Label Noise**: Real-world tweets often use emoticons ironically or sarcastically, introducing mislabeled records into the training corpus.
  - **Absence of Neutral Ground Truth**: The raw dataset contains zero neutral annotations (only 0 and 4). TweetSense resolves this using calibrated posterior confidence margins ($|P(\text{pos}) - P(\text{neg})| \le 0.15$), but this is an inference calibration rather than human-annotated neutral ground truth.
  - **Temporal Bias**: The corpus was collected in 2009. It lacks modern internet discourse patterns, updated social media slang, and modern emoji lexicons.
- **Recommended Modern Upgrades**: Integrating **TweetEval (Cardiff NLP)** or **Twitter Entity Sentiment (Kaggle)** for clean, human-validated labels.

---

### 2. Sarcasm Model Overfitting & Synthetic Template Leakage
- **The Empirical Reality**: The dedicated sarcasm classifier boasts a **94.32% test accuracy** and **0.9430 Macro-F1**. However, **this metric is inflated due to synthetic template leakage**.
- **Root Cause Analysis**:
  - The sarcasm training pipeline ([`train_sarcasm.py`](file:///c:/Users/r1nc/Projects/twitter_sentiment/backend/ml/train_sarcasm.py)) relies on **~225 sarcastic samples** composed of 75 seed sentences combined with 150 combinatoric template permutations (*e.g., `positive_intro + negative_situation + sarcastic_closer`*), evaluated against a test split of only ~90 samples drawn from the same lexical distribution.
  - The model successfully learned high-contrast syntactic patterns (*"Oh great, [adverse event]. Best day ever."*), but it **overfits to explicit lexical incongruity** and will struggle on subtle, deadpan, contextual, or culturally nuanced sarcasm in the wild.
- **Production Roadmap**: Retraining against verified, large-scale sarcasm corpora such as **SemEval-2018 Task 3 (Irony Detection in Twitter)**, the **Ptáček Twitter Sarcasm Corpus (100k tweets)**, or **SARC (1.3M Reddit posts)**.

---

### 3. Twitter/X API v2 Access & Commercial Paywalling
- **Platform Constraints**:
  - Following Twitter/X developer tier restructuring, the **Free tier no longer permits recent tweet search** (`GET /2/tweets/search/recent`). Searching live posts officially requires the **Basic tier ($100/month)** or **Pro tier ($5,000/month)**.
  - Free access is strictly limited to posting and basic user lookup. Free accounts attempting search will encounter `HTTP 403 Forbidden` or `HTTP 429 Too Many Requests`.
- **Architectural Mitigation (Dual-Mode Design)**:
  - TweetSense intentionally decouples inference from Twitter's API via its **Dual-Source Data Layer**.
  - The **Local Dataset Mode** caches a 250,000 to 1,600,000 tweet slice in memory with pre-computed vectorized indices, providing **100% offline, zero-latency (<10ms), zero-cost execution** that cannot be disrupted by network failure, billing disputes, or API rate limits during academic evaluations or portfolio demonstrations.

---

## Technical Viva & Interview Defense Guide

When presenting or defending TweetSense during an evaluation or interview:

1. **Why replace VADER with a trained ML model?**
   - VADER is a rule-based lexicon. It cannot learn subword patterns, lacks awareness of modern social slang, and fails on syntactic structures like *"wasn't bad, it was actually surprisingly good"*.
   - In our empirical benchmark on 12,000 real tweets, VADER achieved only **51.62% accuracy**, dumping 27.7% of tweets into neutral because compound polarity fell within $\pm 0.05$.
   - TweetSense's calibrated N-gram classifier achieved **79.57% accuracy (+27.95% gain)** with balanced 0.7957 Macro-F1.

2. **Why is sarcasm treated as a separate model?**
   - Sarcasm often uses positive surface words (*"I just love paying fees"*, *"best day ever"*). A single sentiment model often classifies these as positive.
   - Sarcasm detection must be treated as a distinct binary classification task evaluating **lexical incongruity** (positive polarity paired with adverse situation markers) rather than simplistically treating all negative tweets as sarcastic.

3. **Why is the Sarcasm accuracy so high (94.3%), and is it overfitted?**
   - **Frank Answer**: Yes, the current sarcasm test set exhibits template leakage. The model was trained and evaluated on combinatoric contrastive templates. While it reliably catches formulaic surface sarcasm, production deployment requires retraining on open-domain corpora like SemEval-2018 Task 3 or the Ptáček 100k corpus.

4. **Why use Sentiment140 (1.6M) if distant supervision is noisy?**
   - In supervised NLP, 1.6M tweets is extraordinarily large (SemEval benchmarks typically have only 10k–50k samples). It provides immense lexical diversity and vocabulary coverage for linear TF-IDF vectorization. However, we acknowledge the emoticon distant supervision noise as a known boundary and compensate using calibrated decision margins.

5. **How are live tweets handled vs offline data, and what about Twitter's API paywall?**
   - Twitter/X now paywalls recent search behind a $100/month Basic tier. TweetSense's dual-mode architecture guarantees that the platform remains completely functional offline using local indexed memory without requiring paid credentials.
