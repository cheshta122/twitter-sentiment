#!/bin/bash
set -e

echo "==================================="
echo " TweetSense - Setup Script (Unix)"
echo "==================================="

echo ""
echo "[1/4] Setting up Python virtual environment..."
cd backend
python3 -m venv venv
source venv/bin/activate

echo ""
echo "[2/4] Installing Python dependencies..."
pip install -r requirements.txt

echo ""
echo "[3/4] Downloading NLTK data..."
python3 -c "
import nltk
nltk.download('vader_lexicon')
nltk.download('stopwords')
nltk.download('punkt')
nltk.download('punkt_tab')
print('NLTK data ready!')
"

echo ""
echo "[4/4] Installing frontend dependencies..."
cd ../frontend
npm install

echo ""
echo "==================================="
echo " Setup complete!"
echo " Run ./start.sh to launch the app"
echo "==================================="
