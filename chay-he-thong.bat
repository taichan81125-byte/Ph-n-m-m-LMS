@echo off
cd /d "%~dp0"
if not exist ".next\BUILD_ID" (
  echo Dang build ban toi uu lan dau...
  call npm run build
)
echo Dang khoi dong he thong UEd Learn LMS (ban toi uu muot ma) tai http://localhost:3000 ...
start "" "http://localhost:3000"
npm run start
pause
