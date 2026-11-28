# VoyageCraft SOA Microservices — MySQL + Java 25

Services:
- Eureka Server — 8761
- API Gateway — 8080
- Auth Service — 8081
- Package Service — 8082
- Booking Service — 8083
- Payment Service — 8084

## Requirements
- Java 25
- Maven 3.9+ (or use the Maven wrapper if added)
- MySQL 8.x running on port 3306
- MySQL user `root` with password `vidya2006`

Each JPA service uses `spring.jpa.hibernate.ddl-auto=update` and `createDatabaseIfNotExist=true`, so these databases are created automatically: `voyagecraft_auth`, `voyagecraft_package`, `voyagecraft_booking`, `voyagecraft_payment`.

## Start order
1. eureka-server
2. auth-service, package-service, booking-service, payment-service
3. api-gateway

## Postman
Register: `POST http://localhost:8080/api/auth/register`
Login: `POST http://localhost:8080/api/auth/login`
Packages: `GET/POST http://localhost:8080/api/packages`
Bookings: `POST/GET http://localhost:8080/api/bookings` (Bearer token required)
Payments: `POST/GET http://localhost:8080/api/payments`

Booking automatically reads package price/slots and creates a successful payment record through Payment Service. Cancelling a booking restores package slots and attempts a payment refund.

## Frontend
A modern luxury web interface is provided in the `frontend/` directory.

### Quick Start Frontend:
Double-click `START-FRONTEND.bat` or run:
```bash
cd frontend
npx -y serve -s . -l 3000
```
Open **`http://localhost:3000`** in any web browser.

### Frontend Highlights:
- **Cinematic Authentication**: Dedicated Sign In and Registration portal (`login.html`) connecting directly to Auth Service (`:8081`) via Spring Cloud Gateway (`:8080`) with Bcrypt password verification and JWT token sessions.
- **Curated Travel Catalog**: High-resolution travel photography, dynamic filters by destination, budget, and categories (Beach, Mountain, Culture, Luxury).
- **Direct Microservice Gateway Integration**: Real-time HTTP communication with Spring Cloud Gateway on `http://localhost:8080`.
- **Full Database Persistence**: Every registration, login, package modification, booking, and payment cancellation reflects immediately in MySQL 8.
- **Instant Booking & Real-time Slots**: Real-time slot reservation, fare calculations, and automated payment generation with slot decrementing in `travel_packages`.
- **Boarding Passes & Receipts**: Luxury digital tickets with reservation codes, cancellation with automatic slot restoration in MySQL, and financial receipts.
- **Package Management Console**: Admin inventory table with one-click slot increments/decrements, package creation, editing, and deletion synced to MySQL.

