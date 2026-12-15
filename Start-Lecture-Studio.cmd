@echo off
setlocal
cd /d "%~dp0"
rem Prefer the app's own key without changing the Windows environment.
if exist ".env.local" (
  findstr /B /R /C:"ANTHROPIC_API_KEY=." ".env.local" >nul 2>&1 && set "ANTHROPIC_API_KEY="
)
where node.exe >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 20 or newer, then run this launcher again.
  pause
  exit /b 1
)
if not exist "node_modules\vite\bin\vite.js" (
  call npm ci || goto :failed
)
call npm run build || goto :failed
call npm run preview -- --strictPort --open
if errorlevel 1 goto :failed
exit /b

:failed
echo Lecture Studio could not start. See the error above.
pause
exit /b 1
