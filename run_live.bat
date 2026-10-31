@echo off
title Smart Bug Tracking System (SBTS) - Live Server
cd /d "%~dp0"

echo =========================================================================
echo    Starting Smart Bug Tracking System (SBTS) Live Environment...
echo =========================================================================
echo.

where python >nul 2>nul
if %errorlevel% equ 0 (
    python run_live.py
    goto end
)

where py >nul 2>nul
if %errorlevel% equ 0 (
    py run_live.py
    goto end
)

echo [ERROR] Python is not installed or not found in system PATH.
echo Please install Python 3 or add it to PATH and try again.
pause

:end
