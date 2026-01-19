@echo off
echo ================================
echo   TSEC Contact Form Test
echo ================================
echo.
echo Starting test server on port 3002...
echo.
cd /d "%~dp0"
node test-server.js
echo.
echo Press any key to exit...
pause > nul
