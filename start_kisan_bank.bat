@echo off
echo =========================================
echo      Starting Kisan Bank Servers
echo =========================================
echo.

echo 1. Starting Node.js Backend Server (Port 5005)
start /B cmd /c "cd /d C:\Users\HP\Downloads\Banking\server && npm run dev > backend_log.txt 2>&1"

echo 2. Starting React Frontend (Port 3000)
start /B cmd /c "cd /d C:\Users\HP\Downloads\Banking\client && npm run dev > frontend_log.txt 2>&1"

echo.
echo Both servers are starting up in the background!
echo Opening browser in 5 seconds...
timeout /t 5 /nobreak >nul
start http://localhost:3000
