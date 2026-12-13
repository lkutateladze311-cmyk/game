@echo off
cd /d "%~dp0Editable-Project"
where node >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 24 or newer to run the optional server.
  echo You can play offline by opening index.html.
  pause
  exit /b 1
)
node server.cjs
pause
