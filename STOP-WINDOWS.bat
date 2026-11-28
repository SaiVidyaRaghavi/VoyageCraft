@echo off
echo Stopping all VoyageCraft microservices, load-balanced duplicates, and frontend...
for %%p in (8761 8080 8081 8082 8083 8084 8092 8093 8094 3000) do (
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":%%p "') do (
        taskkill /F /PID %%a >nul 2>&1
    )
)
echo All microservices and frontend stopped.