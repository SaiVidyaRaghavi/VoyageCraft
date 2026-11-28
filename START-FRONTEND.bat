@echo off
title VoyageCraft Frontend
echo ========================================================
echo   Launching VoyageCraft Luxury Travel Platform Frontend
echo ========================================================
echo.
cd /d "%~dp0frontend"
start http://localhost:3000
npx -y serve . -l 3000
pause
