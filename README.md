# Library Catalog, Membership and Lending System

Full-stack Library Management System built with **Angular 22**, **Spring Boot 4 (Java 21)**, and **MySQL 8**.

## Prerequisites
- Java 21+ (JDK 27 installed locally, targeting Java 21)
- Maven (or IntelliJ IDEA bundled Maven)
- Node.js 20+ & npm
- MySQL 8 & MySQL Workbench
- Postman (for API verification)

## Project Structure
```text
Library-Management-System/
├── backend/library-backend/    # Spring Boot REST API
├── frontend/library-frontend/  # Angular 22 SPA
├── database/                   # schema.sql and sample-data.sql
├── documentation/              # Architecture, ER Diagram, API docs, Testing report
├── postman/                    # Postman collection
└── README.md
```

## 1. Database Setup (MySQL 8)
Run `database/schema.sql` (and optionally `database/sample-data.sql`) in MySQL Workbench or CLI:
```powershell
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p -e "SOURCE database/schema.sql"
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p -e "SOURCE database/sample-data.sql"
```

## 2. Run the Backend (Spring Boot)
Supply your MySQL credentials via environment variables (never commit passwords):
```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-27.0.1.1"
$env:DB_URL = "jdbc:mysql://localhost:3306/library_management_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USERNAME = Read-Host "Enter MySQL username"
$secPass = Read-Host "Enter MySQL password" -AsSecureString
$env:DB_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secPass))

cd backend/library-backend
& "C:\Program Files\JetBrains\IntelliJ IDEA 2026.3\plugins\maven-plugin\lib\maven3\bin\mvn.cmd" spring-boot:run
```
Backend API runs at `http://localhost:8080/api`.

## 3. Run the Frontend (Angular)
```powershell
cd frontend/library-frontend
npm install
npx ng serve
```
Frontend runs at `http://localhost:4200`.

## 4. API & Testing
- Import `postman/Library-Management-System.postman_collection.json` into Postman.
- See [API-Documentation.md](documentation/API-Documentation.md) and [TESTING.md](documentation/TESTING.md).
