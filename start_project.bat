@echo off
title Smart Bug Tracking System (SBTS) Launcher
cd /d "%~dp0"

echo =========================================================================
echo    Smart Bug Tracking System (SBTS) - Starting Services
echo =========================================================================
echo.

echo 1. Starting Laravel Backend on port 8000...
start "SBTS Backend (Port 8000)" cmd /k "cd /d %~dp0backend && set PHP_CLI_SERVER_WORKERS=4 && php artisan serve --host=127.0.0.1 --port=8000 --no-reload"

echo 2. Starting Laravel Reverb WebSocket on port 8080...
start "SBTS Reverb (Port 8080)" cmd /k "cd /d %~dp0backend && php artisan reverb:start --host=127.0.0.1 --port=8080"

echo 3. Starting React + Vite Frontend on port 5173...
start "SBTS Frontend (Port 5173)" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo =========================================================================
echo    All 3 services launched successfully!
echo    - Backend:   http://127.0.0.1:8000
echo    - Reverb:    ws://127.0.0.1:8080
echo    - Frontend:  http://localhost:5173
echo.
echo    Keep the service windows open while using the application.
echo =========================================================================
echo.

ping 127.0.0.1 -n 4 >nul
start http://localhost:5173
