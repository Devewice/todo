@echo off
cd /d "%~dp0"

where python >nul 2>nul
if not errorlevel 1 (
    python "%~dp0services.py"
    if errorlevel 1 pause
    exit /b %errorlevel%
)

where py >nul 2>nul
if not errorlevel 1 (
    py "%~dp0services.py"
    if errorlevel 1 pause
    exit /b %errorlevel%
)

echo Falta Python.
pause
exit /b 1
