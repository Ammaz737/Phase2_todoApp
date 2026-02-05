@echo off
REM Development server startup script for Windows

echo Starting Todo API Development Server...

REM Check if .env exists
if not exist .env (
    echo Warning: .env file not found
    echo Copy .env.example to .env and configure it
    exit /b 1
)

REM Start Uvicorn server with auto-reload
echo Starting server on http://localhost:8000
echo API Docs: http://localhost:8000/docs
echo Health Check: http://localhost:8000/api/v1/health
echo.

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
