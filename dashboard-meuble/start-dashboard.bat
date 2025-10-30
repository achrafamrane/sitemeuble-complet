@echo off
echo Starting Dashboard Application...
echo.
echo Dashboard will run on http://localhost:3001
echo.

cd /d "%~dp0"
set PORT=3001
call npm run dev

