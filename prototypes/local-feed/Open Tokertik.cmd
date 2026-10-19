@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 22 or newer, then try again.
  pause
  exit /b 1
)
if not exist "%~dp0node_modules\mongodb" (
  echo Run npm install in this folder first, then try again.
  pause
  exit /b 1
)
if not defined PORT set "PORT=3000"
node "%~dp0launcher.mjs"
if errorlevel 1 (
  pause
  exit /b 1
)
start "" "http://127.0.0.1:%PORT%/"
endlocal
