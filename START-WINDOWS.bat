@echo off
echo =====================================================================
echo   VoyageCraft SOA Suite - Load Balanced Microservices
echo   Java 25 LTS ^| Spring Boot 3.3 ^| Spring Cloud ^| MySQL 8
echo =====================================================================

echo [1/10] Launching Eureka Discovery Server (Port 8761)...
start "Eureka" cmd /k "cd /d %~dp0backend\eureka-server && mvnw.cmd spring-boot:run"
echo        Waiting 10s for Eureka to initialize...
ping 127.0.0.1 -n 11 >nul

echo [2/10] Launching Auth Service (Port 8081)...
start "Auth" cmd /k "cd /d %~dp0backend\auth-service && mvnw.cmd spring-boot:run"

echo [3/10] Launching Package Service - Instance 1 (Port 8082)...
start "Package-1" cmd /k "cd /d %~dp0backend\package-service && mvnw.cmd spring-boot:run"

echo [4/10] Launching Package Service - Instance 2 (Port 8092)...
start "Package-2" cmd /k "cd /d %~dp0backend\package-service-2 && mvnw.cmd spring-boot:run"

echo [5/10] Launching Booking Service - Instance 1 (Port 8083)...
start "Booking-1" cmd /k "cd /d %~dp0backend\booking-service && mvnw.cmd spring-boot:run"

echo [6/10] Launching Booking Service - Instance 2 (Port 8093)...
start "Booking-2" cmd /k "cd /d %~dp0backend\booking-service-2 && mvnw.cmd spring-boot:run"

echo [7/10] Launching Payment Service - Instance 1 (Port 8084)...
start "Payment-1" cmd /k "cd /d %~dp0backend\payment-service && mvnw.cmd spring-boot:run"

echo [8/10] Launching Payment Service - Instance 2 (Port 8094)...
start "Payment-2" cmd /k "cd /d %~dp0backend\payment-service-2 && mvnw.cmd spring-boot:run"

echo        Waiting 15s for microservices to register with Eureka...
ping 127.0.0.1 -n 16 >nul

echo [9/10] Launching API Gateway (Port 8080)...
start "Gateway" cmd /k "cd /d %~dp0backend\api-gateway && mvnw.cmd spring-boot:run"

echo [10/10] Launching Web Application (Port 3000)...
start "Frontend" cmd /k "cd /d %~dp0frontend && npx -y serve . -l 3000"

echo.
echo =====================================================================
echo   All VoyageCraft microservices launched successfully!
echo   * Web App:       http://localhost:3000
echo   * Sign In Page:  http://localhost:3000/login.html
echo   * API Gateway:   http://localhost:8080
echo   * Eureka Portal: http://localhost:8761
echo.
echo   Load Balanced Duplicate Services:
echo   - PACKAGE-SERVICE:  Port 8082 (package-service)   + Port 8092 (package-service-2)
echo   - BOOKING-SERVICE:  Port 8083 (booking-service)   + Port 8093 (booking-service-2)
echo   - PAYMENT-SERVICE:  Port 8084 (payment-service)   + Port 8094 (payment-service-2)
echo   - AUTH-SERVICE:     Port 8081 (single instance)
echo =====================================================================