@echo off
setlocal
cd /d "%~dp0"
set "PORT=5311"
if not exist ".env" (
  echo Configure .env using .env.example first.
  pause
  exit /b 1
)
for /f "tokens=2 delims==" %%P in ('findstr /b "PORT=" .env') do set "PORT=%%P"
set "URL=http://127.0.0.1:%PORT%/"
curl.exe -fs "%URL%api/health" >nul 2>nul
if not errorlevel 1 (
  start "" "%URL%"
  exit /b 0
)
if not exist node_modules\express (
  call npm.cmd ci
  if errorlevel 1 goto failed
)
echo %URL%
if /i not "%~1"=="--no-open" start "" /b powershell.exe -NoProfile -WindowStyle Hidden -Command "foreach ($i in 1..25) { try { Invoke-WebRequest -UseBasicParsing '%URL%' -TimeoutSec 1 | Out-Null; Start-Process '%URL%'; break } catch { Start-Sleep -Milliseconds 400 } }"
node server.js
if not errorlevel 1 exit /b 0
:failed
echo Check settings above.
pause
exit /b 1
