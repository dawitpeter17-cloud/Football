@echo off
rem TactiScope Football Analyser - start (no dependencies, Python 3 only)
cd /d %~dp0
if "%PORT%"=="" set PORT=8765
echo TactiScope starting on http://localhost:%PORT%  (Ctrl+C to stop)
python server.py
pause
