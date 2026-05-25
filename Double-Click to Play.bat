@echo off
title BeatZone Launcher 🎵
echo ==========================================================
echo       🎵 STARTING BEATZONE PREMIUM LOCAL SERVER 🎵
echo ==========================================================
echo.
echo  -> Starting PowerShell background server on port 8000...
echo  -> Your browser will open http://localhost:8000/ automatically!
echo.
echo ==========================================================
cd /d "%~dp0"
powershell -ExecutionPolicy Bypass -File .\start_server.ps1
pause
