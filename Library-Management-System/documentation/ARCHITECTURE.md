# Architecture & Implementation Plan — Library Catalog, Membership & Lending System

## 1. Environment & Technology Stack

| Layer | Technology | Observed Environment / Target |
| :--- | :--- | :--- |
| **Frontend** | Angular, TypeScript, Angular Router, HttpClient, Reactive Forms, Custom Responsive CSS | Angular CLI `22.3.0`, Node.js `v26.13.1`, npm `11.20.0` |
| **Backend** | Java 21, Spring Boot 3.x, Spring Web, Spring Data JPA, Hibernate, Bean Validation, Maven | JDK `27.0.1.1` installed (configured to target Java 21), Maven Wrapper (`mvnw`) |
| **Database** | MySQL 8 (InnoDB) | MySQL Community Server `8.0.46`, MySQL Workbench `8.0` |
| **Testing & VCS** | JUnit 5 / Spring Boot Test, Postman, Git | Git `2.53.0.windows.3` |

---

## 2. Architecture Summary

The system follows a clean three-tier client-server architecture:

1. **Presentation Layer (`frontend/library-frontend`)**:
   - Feature-based Angular SPA using standalone components, typed models, `HttpClient` services, Reactive Forms, and a shared layout (`sidebar`, `header`, `main-layout`).
   - Environment configuration (`environment.ts`) stores the backend API base URL (`http://localhost:8080/api`).
   - All data is fetched from and persisted to the Spring Boot REST API; no mock arrays or JSON Server.

2. **Application & Business Layer (`backend/library-backend`)**:
   - Layered Spring Boot architecture (`com.library`):
     - `config/`: CORS configuration, application properties/policies (`library.loan.default-days`, `library.reservation.expiry-days`).
     - `controller/`: Thin REST controllers mapping HTTP requests to services and returning DTOs with proper status codes (`200`, `201`, `204`, `400`, `404`, `409`).
     - `service/`: Business rule enforcement, validation, and `@Transactional` boundaries (especially for `issue` and `return` workflows).
     - `repository/`: Spring Data JPA interfaces with custom query methods for search, filtering, and overdue/active checks.
     - `entity/`: JPA entities + enums (`MemberStatus`, `CopyStatus`, `LoanStatus`, `ReservationStatus`).
     - `dto/request` & `dto/response`: Strict separation from persistence entities.
     - `exception/`: `@RestControllerAdvice` global exception handler returning structured JSON error payloads.

3. **Persistence Layer (`database/` & MySQL 8)**:
   - Relational schema in `library_management_db` using InnoDB, explicit primary/foreign keys, unique constraints, and indexes.
   - `spring.jpa.hibernate.ddl-auto=validate` in the final configuration so the backend validates against `database/schema.sql`.
   - Historical records (`Loan`, `Reservation`) are preserved; records with history are deactivated/status-updated rather than cascade-deleted.

---

## 3. Entity Relationship Summary

### Entities
1. **`Book`** (`books`)
   - `bookId` (PK, BIGINT AUTO_INCREMENT)
   - `isbn` (UNIQUE, VARCHAR(20), NOT NULL)
   - `title` (VARCHAR(255), NOT NULL)
   - `author` (VARCHAR(255), NOT NULL — searchable text)
   - `publisher` (VARCHAR(150))
   - `category` (VARCHAR(100))
   - `publicationYear` (INT)
   - `active` (BOOLEAN, default `true` — supports safe deactivation without breaking history)

2. **`Member`** (`members`)
   - `memberId` (PK, BIGINT AUTO_INCREMENT)
   - `membershipNumber` (UNIQUE, VARCHAR(30), NOT NULL)
   - `fullName` (VARCHAR(150), NOT NULL)
   - `email` (UNIQUE, VARCHAR(150), NOT NULL)
   - `phone` (VARCHAR(30))
   - `joinDate` (DATE, NOT NULL)
   - `memberStatus` (ENUM: `ACTIVE`, `INACTIVE`, `SUSPENDED`)

3. **`BookCopy`** (`book_copies`)
   - `copyId` (PK, BIGINT AUTO_INCREMENT)
   - `bookId` (FK -> `books.book_id`, NOT NULL)
   - `accessionNumber` (UNIQUE, VARCHAR(50), NOT NULL)
   - `shelfLocation` (VARCHAR(100))
   - `copyStatus` (ENUM: `AVAILABLE`, `ISSUED`, `MAINTENANCE`, `LOST`, `RETIRED`)
   - `conditionNotes` (VARCHAR(500))

4. **`Loan`** (`loans`)
   - `loanId` (PK, BIGINT AUTO_INCREMENT)
   - `loanNumber` (UNIQUE, VARCHAR(40), NOT NULL)
   - `copyId` (FK -> `book_copies.copy_id`, NOT NULL)
   - `memberId` (FK -> `members.member_id`, NOT NULL)
   - `issueDate` (DATE, NOT NULL)
   - `dueDate` (DATE, NOT NULL)
   - `returnDate` (DATE, NULLABLE)
   - `loanStatus` (ENUM: `ACTIVE`, `RETURNED`, `OVERDUE`)

5. **`Reservation`** (`reservations`)
   - `reservationId` (PK, BIGINT AUTO_INCREMENT)
   - `bookId` (FK -> `books.book_id`, NOT NULL)
   - `memberId` (FK -> `members.member_id`, NOT NULL)
   - `reservationDate` (DATE, NOT NULL)
   - `expiryDate` (DATE, NOT NULL)
   - `reservationStatus` (ENUM: `ACTIVE`, `FULFILLED`, `CANCELLED`, `EXPIRED`)

### Relationships
- `Book` (1) ---> (N) `BookCopy` (`ON DELETE RESTRICT`)
- `BookCopy` (1) ---> (N) `Loan` (`ON DELETE RESTRICT`)
- `Member` (1) ---> (N) `Loan` (`ON DELETE RESTRICT`)
- `Book` (1) ---> (N) `Reservation` (`ON DELETE RESTRICT`)
- `Member` (1) ---> (N) `Reservation` (`ON DELETE RESTRICT`)

---

## 4. REST API Plan

Base URL: `/api`

### Dashboard
- `GET /api/dashboard/summary` — Live counts: total titles, total copies, available copies, active loans, overdue loans, active members, active reservations.

### Books (`/api/books`)
- `GET /api/books` — List/search books (optional query params: `query`, `category`, `activeOnly`).
- `GET /api/books/{id}` — Get book details including copy availability summary.
- `POST /api/books` — Create a new book (`201 Created`).
- `PUT /api/books/{id}` — Update book details (`200 OK`).
- `PATCH /api/books/{id}/deactivate` — Safe deactivation (`200 OK`).
- `DELETE /api/books/{id}` — Delete only if no copies/reservations exist; otherwise `409 Conflict` (`204 No Content`).

### Book Copies (`/api/book-copies`)
- `GET /api/book-copies` — List copies (optional filters: `bookId`, `status`, `query`).
- `GET /api/book-copies/{id}` — Get copy details.
- `POST /api/book-copies` — Add a physical copy to a book (`201 Created`).
- `PUT /api/book-copies/{id}` — Update shelf location, condition, or allowed status (`200 OK`).
- `DELETE /api/book-copies/{id}` — Delete only if no loan history exists; otherwise `409 Conflict` (`204 No Content`).

### Members (`/api/members`)
- `GET /api/members` — List/search members (optional filters: `query`, `status`).
- `GET /api/members/{id}` — Get member profile.
- `GET /api/members/{memberId}/loans` — Get loan history for a member.
- `POST /api/members` — Register a new member (`201 Created`).
- `PUT /api/members/{id}` — Update member details/status (`200 OK`).
- `PATCH /api/members/{id}/deactivate` — Safe deactivation (`200 OK`).

### Loans (`/api/loans`)
- `GET /api/loans` — List loans (optional filters: `status`, `memberId`, `copyId`).
- `GET /api/loans/{id}` — Get loan details.
- `GET /api/loans/overdue` — List overdue active loans.
- `POST /api/loans/issue` — Issue an available copy to an active member (`201 Created`, `@Transactional`).
- `POST /api/loans/{loanId}/return` — Return an active loan and update copy status (`200 OK`, `@Transactional`).

### Reservations (`/api/reservations`)
- `GET /api/reservations` — List reservations (optional filters: `status`, `bookId`, `memberId`).
- `GET /api/reservations/{id}` — Get reservation details.
- `POST /api/reservations` — Create a reservation when no copy is available (`201 Created`).
- `POST /api/reservations/{reservationId}/cancel` — Cancel an active reservation (`200 OK`).

---

## 5. Phased Implementation Sequence

1. **Phase 1 (Current)**: Workspace inspection, folder structure, architecture & API plan, clarify open decisions.
2. **Phase 2**: MySQL schema (`schema.sql`), sample data (`sample-data.sql`), ER diagram, and MySQL Workbench verification.
3. **Phase 3**: Spring Boot project initialization, MySQL configuration, entities, enums, repositories, and DTOs.
4. **Phase 4**: Services, business rules, controllers, global exception handling, unit/integration tests, and Postman verification.
5. **Phase 5**: Angular application setup, layout/navigation, design system, and feature UI pages.
6. **Phase 6**: Full API integration, reactive forms, search/filters, error/loading states.
7. **Phase 7**: End-to-end system testing across MySQL, Spring Boot, and Angular, including restart persistence.
8. **Phase 8**: Final documentation (`README.md`, `API-Documentation.md`, `TESTING.md`), Postman collection export, and screenshots.
