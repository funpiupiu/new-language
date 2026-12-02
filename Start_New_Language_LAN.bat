@echo off
title New Language - Internal Web Server (Port 3003)
cd /d "%~dp0"
echo [New Language] Dang khoi chay may chu noi bo cong 3003...
if not exist "dist\index.html" (
  echo [New Language] Chua co ban build, dang chay npm run build...
  call npm run build
)
node server.mjs
pause
