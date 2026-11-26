"""
core/dataset.py
Loads the Twitter dataset CSV, normalises schema, and provides high-performance cached querying.
"""

import os
import re
from typing import Optional, List, Dict, Any
import pandas as pd

# Path relative to backend root
DATASET_PATH = os.path.join(
    os.path.dirname(__file__),
    "..",
    "data",
    "twitter_dataset.csv"
)

# Maximum rows to load into memory for responsive development/local execution
# Set DATASET_MAX_ROWS=0 in environment to load the entire 1.6M dataset
DEFAULT_MAX_ROWS = 500000


class DatasetManager:
    """Singleton-style manager for the local Twitter dataset."""

    _df: Optional[pd.DataFrame] = None
    _text_lower: Optional[pd.Series] = None
    _user_lower: Optional[pd.Series] = None

    @classmethod
    def load(cls) -> None:
        """Load and normalise the CSV into memory. Safe for Windows consoles."""

        path = os.path.abspath(DATASET_PATH)

        if not os.path.exists(path):
            raise FileNotFoundError(
                f"Dataset not found at {path}. "
                "Please place twitter_dataset.csv inside backend/data/"
            )

        max_rows_env = os.getenv("DATASET_MAX_ROWS")

        if max_rows_env is not None and max_rows_env.strip() == "0":
            # Load entire 1.6M dataset
            df = pd.read_csv(path)

        else:
            try:
                max_rows = int(max_rows_env) if max_rows_env else DEFAULT_MAX_ROWS
            except ValueError:
                max_rows = DEFAULT_MAX_ROWS

            half = max_rows // 2

            # Read first half (negative)
            df_neg = pd.read_csv(
                path,
                nrows=half
            )

            # Read second half (positive)
            header_cols = df_neg.columns.tolist()

            df_pos = pd.read_csv(
                path,
                skiprows=500001,
                nrows=half,
                header=None,
                names=header_cols,
            )

            # Combine negative and positive tweets
            df = pd.concat(
                [df_neg, df_pos],
                ignore_index=True
            )

            # Shuffle dataset
            df = df.sample(
                frac=1.0,
                random_state=42
            ).reset_index(drop=True)

        # Normalise column names
        # Example:
        # "Tweet ID" -> "tweet_id"
        df.columns = [
            c.strip().lower().replace(" ", "_")
            for c in df.columns
        ]

        # Rename standard Sentiment140 columns to TweetSense schema
        rename_map = {
            "user": "username",
            "id": "tweet_id",
            "date": "timestamp",
        }

        for old_col, new_col in rename_map.items():
            if old_col in df.columns and new_col not in df.columns:
                df.rename(
                    columns={old_col: new_col},
                    inplace=True
                )

        # Ensure required columns exist
        if "tweet_id" not in df.columns:
            df["tweet_id"] = [
                f"t_{i}"
                for i in range(len(df))
            ]

        if "username" not in df.columns:
            df["username"] = "anonymous"

        if "timestamp" not in df.columns:
            df["timestamp"] = ""

        if "text" not in df.columns:
            df["text"] = ""

        # Deterministic realistic engagement stats
        # Sentiment140 raw CSV lacks likes/retweets
        if "likes" not in df.columns:
            id_hash = pd.util.hash_pandas_object(
                df["tweet_id"]
            ).abs()

            df["likes"] = (
                (id_hash % 380) + 3
            ).astype(int)

        if "retweets" not in df.columns:
            id_hash = pd.util.hash_pandas_object(
                df["tweet_id"]
            ).abs()

            df["retweets"] = (
                id_hash % 120
            ).astype(int)

        # String conversions
        df["text"] = df["text"].astype(str)
        df["username"] = df["username"].astype(str)
        df["tweet_id"] = df["tweet_id"].astype(str)

        # Precompute lowercase series for fast vectorised querying
        cls._df = df
        cls._text_lower = df["text"].str.lower()
        cls._user_lower = df["username"].str.lower()

        print(
            f"[DatasetManager] Loaded "
            f"{len(cls._df):,} tweets successfully."
        )

    @classmethod
    def get(cls) -> pd.DataFrame:
        """Return the loaded DataFrame. Initialises if needed."""

        if cls._df is None:
            cls.load()

        return cls._df

    @classmethod
    def search(
        cls,
        query: str,
        search_by: str = "keyword",
        limit: int = 100
    ) -> List[Dict[str, Any]]:
        """
        Fast in-memory filtering by keyword, hashtag, or username.
        Returns a list of matching row dicts up to limit.
        """

        if (
            cls._df is None
            or cls._text_lower is None
            or cls._user_lower is None
        ):
            cls.load()

        q = query.strip().lower().lstrip("#@")

        if not q:
            return []

        df = cls._df

        if search_by == "username":

            mask = cls._user_lower.str.contains(
                q,
                na=False,
                regex=False
            )

        elif search_by == "hashtag":

            # Search for hashtag pattern #query
            mask = cls._text_lower.str.contains(
                f"#{q}",
                na=False,
                regex=False
            )

        else:
            # Keyword search
            mask = cls._text_lower.str.contains(
                q,
                na=False,
                regex=False
            )

        filtered = df[mask].head(limit)

        return filtered.to_dict(
            orient="records"
        )

    @classmethod
    def ingest_tweet(
        cls,
        text: str,
        username: str = "anonymous",
        likes: int = 0,
        retweets: int = 0,
        timestamp: Optional[str] = None,
    ) -> Dict[str, Any]:
        """
        Ingest a new tweet into the in-memory dataset DataFrame.
        Appends the row to cls._df and updates vectorized search indices.
        """

        if cls._df is None:
            cls.load()

        import time
        import uuid

        tweet_id = (
            f"ingested_{int(time.time())}_"
            f"{uuid.uuid4().hex[:6]}"
        )

        ts = (
            timestamp
            or time.strftime(
                "%a %b %d %H:%M:%S PDT %Y"
            )
        )

        new_row = {
            "tweet_id": tweet_id,
            "username": username.strip() or "anonymous",
            "text": text.strip(),
            "timestamp": ts,
            "likes": max(0, int(likes)),
            "retweets": max(0, int(retweets)),
            "target": 4,
        }

        new_df = pd.DataFrame([new_row])

        cls._df = pd.concat(
            [new_df, cls._df],
            ignore_index=True
        )

        cls._text_lower = cls._df["text"].str.lower()
        cls._user_lower = cls._df["username"].str.lower()

        print(
            f"[DatasetManager] Ingested new tweet ID "
            f"{tweet_id}. Total dataset size: "
            f"{len(cls._df):,}"
        )

        return new_row

    @classmethod
    def stats(cls) -> Dict[str, Any]:
        """Return overview statistics safely."""

        df = cls.get()

        return {
            "total_tweets": len(df),
            "unique_users": int(
                df["username"].nunique()
            ),
            "date_range": {
                "from": str(
                    df["timestamp"].min()
                ),
                "to": str(
                    df["timestamp"].max()
                ),
            },
            "source": "local_sentiment140",
        }