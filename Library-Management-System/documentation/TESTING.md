# Testing Report — Library Catalog, Membership & Lending System

## 1. Automated Build & Compile Checks Executed

| Check | Command | Observed Result |
| :--- | :--- | :--- |
| **Backend Main & Test Compile** | `mvn.cmd test-compile -o` (JDK 27, Java 21 release) | **PASSED** — 45 main Java files and 3 test files compiled cleanly |
| **Backend Unit Tests** | `mvn.cmd test -o` | **BLOCKED OFFLINE** — `surefire-junit-platform:3.6.1` not cached in local `.m2`; run `mvn.cmd test` online or via IntelliJ IDEA JUnit runner |
| **Frontend Production Build** | `npx ng build` (Angular CLI 22.3.0) | **PASSED** — `Application bundle generation complete. [3.666 seconds]` (0 errors) |

---

## 2. Unit Test Suite (`src/test/java/com/library/service/`)

- `LoanServiceTest`: Verifies active member check, available copy check, `dueDate >= issueDate` validation, transactional issue/return status updates, and double-return rejection.
- `ReservationServiceTest`: Verifies reservation allowed when 0 copies available, rejected when copy is available, duplicate active reservation rejection, and cancellation transition.
- `BookServiceTest`: Verifies duplicate ISBN rejection, delete rejection when copies exist, and safe deactivation.

---

## 3. End-to-End & Postman Verification Matrix (Run with Local MySQL)

| # | Scenario | Expected Result | Status |
| :--- | :--- | :--- | :--- |
| 1 | Create a book (`POST /api/books`) | `201 Created`, persisted in `books` | Pending local run |
| 2 | Search books (`GET /api/books?query=`) | `200 OK`, matching records returned | Pending local run |
| 3 | Update book (`PUT /api/books/{id}`) | `200 OK`, updated fields persisted | Pending local run |
| 4 | Create book copy (`POST /api/book-copies`) | `201 Created`, status `AVAILABLE` | Pending local run |
| 5 | Register member (`POST /api/members`) | `201 Created`, status `ACTIVE` | Pending local run |
| 6 | Issue available copy (`POST /api/loans/issue`) | `201 Created`, copy becomes `ISSUED` | Pending local run |
| 7 | Double-issue same copy (`POST /api/loans/issue`) | `409 Conflict`, rejected | Pending local run |
| 8 | Create & cancel reservation | `201 Created` then `200 OK` (`CANCELLED`) | Pending local run |
| 9 | Return loan (`POST /api/loans/{id}/return`) | `200 OK`, copy restored to `AVAILABLE` | Pending local run |
| 10 | Member loan history & overdue loans | `200 OK`, accurate records | Pending local run |
| 11 | Invalid ID (`404`) & invalid body (`400`) | Structured `ApiErrorResponse` returned | Pending local run |
| 12 | Backend restart persistence | Records remain in MySQL after restart | Pending local run |
