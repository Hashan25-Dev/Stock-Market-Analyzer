@echo off
echo ================================================
echo   Stock Market Analyzer - Starting Application
echo ================================================
echo.

REM Start backend
echo [1/2] Starting FastAPI backend on port 8000...
cd /d "%~dp0backend"
start "Backend" cmd /k "python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000"

REM Wait a moment for backend to initialize
timeout /t 3 /nobreak > nul

REM Start frontend
echo [2/2] Starting React frontend on port 5173...
cd /d "%~dp0frontend"
start "Frontend" cmd /k "npm run dev"

echo.
echo ================================================
echo   Backend:  http://localhost:8000
echo   API Docs: http://localhost:8000/docs
echo   Frontend: http://localhost:5173
echo ================================================
echo.
echo Both servers are running in separate windows.
echo Close this window or press any key to exit.
pause > nul
