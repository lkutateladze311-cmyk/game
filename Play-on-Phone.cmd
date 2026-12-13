@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 24 or newer to use the Wi-Fi launcher.
  echo For desktop play, double-click index.html instead.
  pause
  exit /b 1
)
node phone.cjs
if errorlevel 1 pause
