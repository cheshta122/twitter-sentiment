@echo off
echo ===================================
echo  TweetSense - Setup Script (Windows)
echo ===================================

echo.
echo [1/4] Setting up Python virtual environment...
cd backend
python -m venv venv
call venv\Scripts\activate

echo.
echo [2/4] Installing Python dependencies...
pip install -r requirements.txt

echo.
echo [3/4] Downloading NLTK data...
python -c "import nltk; nltk.download('vader_lexicon'); nltk.download('stopwords'); nltk.download('punkt'); nltk.download('punkt_tab'); print('NLTK OK')"

echo.
echo [4/4] Installing frontend dependencies...
cd ..\frontend
call npm install

echo.
echo ===================================
echo  Setup complete!
echo  Run start.bat to launch the app
echo ===================================
pause
