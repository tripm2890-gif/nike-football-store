@echo off
title NIKE FOOTBALL STORE - KHOI DONG MAY CHU
color 0b
echo ========================================================
echo   NIKE FOOTBALL STORE - CUA HANG GIAY BONG DA CHINH HANG
echo ========================================================
echo.
echo Dang khoi dong may chu website...
cd /d "%~dp0"
start http://localhost:3000
npm run dev
pause
