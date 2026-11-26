@echo off
echo ===================================
echo  TweetSense - Starting Servers
echo ===================================

echo Starting backend on http://localhost:8000 ...
start "TweetSense Backend" cmd /k "cd backend && venv\Scripts\activate && python main.py"

timeout /t 3 /nobreak > nul

echo Starting frontend on http://localhost:5173 ...
start "TweetSense Frontend" cmd /k "cd frontend && npm run dev"

timeout /t 4 /nobreak > nul

echo Opening browser...
start http://localhost:5173
