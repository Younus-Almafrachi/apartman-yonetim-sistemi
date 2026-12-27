@echo off
title Apartman Yonetim Sistemi
cd /d "%~dp0"
set PORT=3050
if not exist node_modules call npm.cmd install
start "" cmd /c "ping -n 3 127.0.0.1 >nul && start http://localhost:3050"
node server.js
pause
