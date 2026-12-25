@echo off
rem Starts the local server and opens the admin. Close this window to stop.
cd /d "%~dp0"
set "PY=python"
where py >nul 2>nul && set "PY=py"
start "" /b cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:8000/admin.html"
%PY% tools\serve.py
pause
