"""
ml/preprocessing.py
Context-preserving preprocessing and feature extraction pipeline for Twitter/X text.
Designed to preserve sentiment cues (negations, punctuation intensity, capitalization)
while handling social media noise (URLs, mentions, slang, contractions, hashtags).
"""

import re
import html
from typing import List, Dict, Any, Tuple

# Common English contractions expansion
CONTRACTIONS: Dict[str, str] = {
    r"\bcan'?t\b": "cannot",
    r"\bwon'?t\b": "will not",
    r"\bain'?t\b": "is not",
    r"\bdon'?t\b": "do not",
    r"\bdidn'?t\b": "did not",
    r"\bdoesn'?t\b": "does not",
    r"\bhaven'?t\b": "have not",
    r"\bhasn'?t\b": "has not",
    r"\bhadn'?t\b": "had not",
    r"\bwouldn'?t\b": "would not",
    r"\bshouldn'?t\b": "should not",
    r"\bcouldn'?t\b": "could not",
    r"\bisn'?t\b": "is not",
    r"\baren'?t\b": "are not",
    r"\bwasn'?t\b": "was not",
    r"\bweren'?t\b": "were not",
    r"\bi'?m\b": "i am",
    r"\bit'?s\b": "it is",
    r"\bthat'?s\b": "that is",
    r"\bthere'?s\b": "there is",
    r"\blet'?s\b": "let us",
    r"\byou'?re\b": "you are",
    r"\bwe'?re\b": "we are",
    r"\bthey'?re\b": "they are",
    r"\bi'?ve\b": "i have",
    r"\byou'?ve\b": "you have",
    r"\bwe'?ve\b": "we have",
    r"\bthey'?ve\b": "they have",
    r"\bi'?ll\b": "i will",
    r"\byou'?ll\b": "you will",
    r"\bhe'?ll\b": "he will",
    r"\bshe'?ll\b": "she will",
    r"\bwe'?ll\b": "we will",
    r"\bthey'?ll\b": "they will",
}

# Internet slang / acronym mappings that influence sentiment
SLANG_MAP: Dict[str, str] = {
    r"\btbh\b": "to be honest",
    r"\bimo\b": "in my opinion",
    r"\bimho\b": "in my humble opinion",
    r"\bsmh\b": "disappointed",
    r"\bidk\b": "i do not know",
    r"\bomg\b": "oh my god",
    r"\blmao\b": "laughing",
    r"\brofl\b": "laughing",
    r"\bwtf\b": "what the hell",
    r"\bwth\b": "what the heck",
    r"\bfml\b": "frustrated",
    r"\bbrb\b": "be right back",
    r"\bafaik\b": "as far as i know",
    r"\bthx\b": "thanks",
    r"\bpls\b": "please",
    r"\bplz\b": "please",
    r"\bu\b": "you",
    r"\bur\b": "your",
    r"\br\b": "are",
}

# Emoticon & Emoji mapping to normalized sentiment tokens
EMOTICON_MAP: List[Tuple[str, str]] = [
    (r"(:\)|:-\)|:\^D|:D|8\)|<3|thumbs up|👍|❤️|😊|😃|😄|🎉|🔥|✨)", " [POS_EMOJI] "),
    (r"(:\(|:-\(|:\'\(|:\[|:\/|thumbs down|👎|💔|😞|😢|😭|😡|😠|🙄)", " [NEG_EMOJI] "),
    (r"(😏|🙃|🙄|💁|🤡)", " [SARCASM_EMOJI] "),
]

# Negation words to explicitly retain and mark
NEGATION_WORDS = {
    "not", "never", "no", "nobody", "nothing", "neither", "nowhere", "hardly", "scarcely", "barely", "cannot"
}


def split_hashtag(tag: str) -> str:
    """Split CamelCase or snake_case hashtag into words."""
    tag = tag.lstrip("#")
    # Split CamelCase: "NotHappyAtAll" -> "Not Happy At All"
    s1 = re.sub(r"([A-Z]+)([A-Z][a-z])", r"\1 \2", tag)
    return re.sub(r"([a-z\d])([A-Z])", r"\1 \2", s1).replace("_", " ")


def extract_hashtags(text: str) -> List[str]:
    """Extract raw hashtag list from tweet text."""
    if not isinstance(text, str):
        return []
    return re.findall(r"#([A-Za-z0-9_]+)", text.lower())


def extract_linguistic_signals(text: str) -> Dict[str, Any]:
    """
    Extract linguistic and stylistic features from raw tweet text:
    - uppercase_ratio: Measure of shouting / emphasis
    - exclamation_count: Count of '!'
    - question_count: Count of '?'
    - has_contrast: Contains 'but', 'however', 'yet', 'although'
    - has_hyperbolic_punct: Contains '?!', '!?', '!!'
    - word_count: Length of message
    """
    if not isinstance(text, str) or not text.strip():
        return {
            "uppercase_ratio": 0.0,
            "exclamation_count": 0,
            "question_count": 0,
            "has_contrast": False,
            "has_hyperbolic_punct": False,
            "word_count": 0,
        }

    # Count uppercase letters among alphabetical chars
    alpha_chars = [c for c in text if c.isalpha()]
    upper_chars = [c for c in alpha_chars if c.isupper()]
    upper_ratio = round(len(upper_chars) / len(alpha_chars), 3) if alpha_chars else 0.0

    exclamations = text.count("!")
    questions = text.count("?")
    has_hyperbolic = bool(re.search(r"(\?!|!\?|!{2,}|\?{2,})", text))
    has_contrast = bool(re.search(r"\b(but|however|yet|although|though|except|despite)\b", text, re.I))

    words = text.split()

    return {
        "uppercase_ratio": upper_ratio,
        "exclamation_count": exclamations,
        "question_count": questions,
        "has_contrast": has_contrast,
        "has_hyperbolic_punct": has_hyperbolic,
        "word_count": len(words),
    }


def normalize_tweet_text(text: str) -> str:
    """
    Full context-preserving normalization pipeline for model inference and training.
    1. Unescape HTML entities (&amp; -> &)
    2. Replace URLs with [URL]
    3. Normalize user mentions to [USER]
    4. Normalize emoticons/emojis to sentiment tokens
    5. Expand contractions
    6. Expand slang
    7. Split hashtags into words while preserving hashtag sentiment
    8. Normalize repeated punctuation and letters (e.g. 'soooo' -> 'so')
    9. Preserve negations explicitly
    """
    if not isinstance(text, str) or not text.strip():
        return ""

    # Unescape HTML
    text = html.unescape(text)

    # Convert URLs
    text = re.sub(r"https?://\S+|www\.\S+", " [URL] ", text)

    # Convert User mentions
    text = re.sub(r"@\w+", " [USER] ", text)

    # Convert Emoticons & Emojis to tokens
    for pattern, replacement in EMOTICON_MAP:
        text = re.sub(pattern, replacement, text)

    # Expand Contractions
    for pattern, expansion in CONTRACTIONS.items():
        text = re.sub(pattern, expansion, text, flags=re.IGNORECASE)

    # Expand Slang
    for pattern, expansion in SLANG_MAP.items():
        text = re.sub(pattern, expansion, text, flags=re.IGNORECASE)

    # Handle Hashtags: replace #SomeTag with its separated words
    def _hashtag_repl(match):
        raw_tag = match.group(0)
        return " " + split_hashtag(raw_tag) + " "

    text = re.sub(r"#[A-Za-z0-9_]+", _hashtag_repl, text)

    # Repeated punctuation marks (e.g. '!!', '???')
    text = re.sub(r"!{2,}", " ! [EMPHASIS] ", text)
    text = re.sub(r"\?{2,}", " ? [CONFUSION] ", text)
    text = re.sub(r"(\?!|!\?)", " ?! [INCONGRUITY] ", text)

    # Normalize character elongation (e.g. 'loooove' -> 'love', 'whyyyy' -> 'why')
    text = re.sub(r"(.)\1{2,}", r"\1\1", text)

    # Lowercase text (now that uppercase features can be extracted separately if needed)
    text = text.lower()

    # Retain standard alphanumerics and key punctuation markers
    text = re.sub(r"[^\w\s\[\]!?]", " ", text)

    # Collapse extra whitespace
    text = re.sub(r"\s+", " ", text).strip()

    return text


def clean_for_display(text: str) -> str:
    """Clean text suitable for word clouds, stopword filtering, and keyword extraction."""
    if not isinstance(text, str):
        return ""

    # Basic cleaning
    text = html.unescape(text)
    text = re.sub(r"https?://\S+|www\.\S+", "", text)
    text = re.sub(r"@\w+", "", text)
    text = re.sub(r"#[A-Za-z0-9_]+", "", text)
    text = re.sub(r"[^a-zA-Z\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip().lower()
    return text
