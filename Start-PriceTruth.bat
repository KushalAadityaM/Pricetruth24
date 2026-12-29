@echo off
title PriceTruth Live Server
echo Starting PriceTruth Authorised Live Server on http://localhost:8787 ...
where node >nul 2>nul
if %errorlevel%==0 (
  echo Detected Node.js - launching server\server.js
  start "" "http://localhost:8787"
  node "%~dp0server\server.js"
) else (
  echo Launching zero-install Windows PowerShell server\server.ps1
  start "" "http://localhost:8787"
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server\server.ps1"
)
pause
