# Library Catalog, Membership and Lending System

## Implementation Guide for Google Antigravity

**Project workspace:** `Library-Management-System`\
**Development approach:** Build with Antigravity; run and debug the
backend in IntelliJ IDEA; manage and verify the database in MySQL
Workbench.

------------------------------------------------------------------------

## 1. Project objective

Build a complete full-stack Library Catalog, Membership and Lending
System. The application must support book catalogue management, member
management, physical book-copy inventory, lending transactions, returns
and reservations.

This must be a working application---not a static UI prototype. Angular
must communicate with the Spring Boot REST API, and application data
must persist in MySQL.

## 2. Mandatory technology stack

### Frontend

-   Angular (use the installed Angular CLI version)
-   TypeScript
-   Angular Router
-   Angular HttpClient
-   Reactive Forms
-   Custom responsive CSS

### Backend

-   Java 21
-   Spring Boot
-   Spring Web
-   Spring Data JPA
-   Hibernate
-   Bean Validation
-   Maven

### Database and testing

-   MySQL 8
-   MySQL Workbench
-   Postman
-   Git and GitHub

Do not replace Angular with React. Do not use JSON Server, hardcoded
arrays, in-memory repositories or mock APIs as the final data source.

## 3. Development workflow

1.  Antigravity is the primary environment for creating and modifying
    project files.
2.  IntelliJ IDEA is used to open, run, inspect and debug the Spring
    Boot backend.
3.  MySQL Workbench is used to create the database, execute SQL and
    verify persisted records.
4.  Postman is used to test REST endpoints.
5.  Build in the phases below. Do not attempt the entire project in one
    uncontrolled generation.

Antigravity must inspect existing files before editing them, preserve
working code, explain changes, and run relevant checks after each phase.

## 4. Workspace structure

Create this structure in the workspace:

``` text
Library-Management-System/
├── backend/
│   └── library-backend/
├── frontend/
│   └── library-frontend/
├── database/
│   ├── schema.sql
│   └── sample-data.sql
├── documentation/
│   ├── ER-Diagram/
│   ├── API-Documentation.md
│   ├── TESTING.md
│   └── screenshots/
├── postman/
│   └── Library-Management-System.postman_collection.json
└── README.md
```

Keep generated application code inside `backend/` and `frontend/`. Do
not place unrelated files at the workspace root.

## 5. Core data model

Implement the five required persistent entities below. Use suitable Java
types, constraints, indexes and database relationships.

### 5.1 Book

Suggested fields: - `bookId` --- primary key - `isbn` --- unique
identifier - `title` - `author` - `publisher` - `category` -
`publicationYear`

### 5.2 Member

Suggested fields: - `memberId` --- primary key - `membershipNumber` ---
unique identifier - `fullName` - `email` --- unique - `phone` -
`joinDate` - `memberStatus`

### 5.3 BookCopy

Suggested fields: - `copyId` --- primary key - `bookId` --- foreign key
to Book - `accessionNumber` --- unique identifier - `shelfLocation` -
`copyStatus` - `conditionNotes`

### 5.4 Loan

Suggested fields: - `loanId` --- primary key - `loanNumber` --- unique
identifier - `copyId` --- foreign key to BookCopy - `memberId` ---
foreign key to Member - `issueDate` - `dueDate` - `returnDate` ---
nullable until returned - `loanStatus`

### 5.5 Reservation

Suggested fields: - `reservationId` --- primary key - `bookId` ---
foreign key to Book - `memberId` --- foreign key to Member -
`reservationDate` - `expiryDate` - `reservationStatus`

Keep author as searchable text in Book; do not add an Author entity
unless the assignment is explicitly changed.

### Relationships

-   One Book has many BookCopy records.
-   One BookCopy can have many historical Loan records.
-   One Member can have many Loan records.
-   One Book can have many Reservation records.
-   One Member can have many Reservation records.

Use foreign keys and appropriate delete rules. Preserve loan history; do
not cascade-delete historical transactions when deleting a book, copy or
member.

## 6. Business rules

Implement and test these rules in the service layer:

1.  Only an active member may borrow a book.
2.  Only an available copy may be issued.
3.  Issuing a copy creates a Loan and changes the copy status to
    `ISSUED`.
4.  A copy cannot have more than one active loan at a time.
5.  Returning a loan records the return date, updates its status and
    makes the copy available, unless another valid inventory rule
    prevents it.
6.  Reject invalid dates, missing required fields and invalid status
    transitions.
7.  A member must not create duplicate active reservations for the same
    book.
8.  Reservations are permitted when no copy is available.
9.  Expired and cancelled reservations must not be treated as active.
10. Use database transactions for issue and return operations so related
    changes succeed or fail together.
11. Do not physically delete records when doing so would damage
    transaction history. Use deactivation/status changes where
    appropriate.
12. Return clear validation and business-rule errors to the frontend.

Define loan duration and reservation expiry as configurable values or
document the chosen defaults. Do not silently invent assignment-specific
policies.

## 7. Backend architecture

Use layered architecture:

``` text
backend/library-backend/
└── src/main/java/com/library/
    ├── LibraryBackendApplication.java
    ├── config/
    ├── controller/
    ├── dto/
    │   ├── request/
    │   └── response/
    ├── entity/
    ├── exception/
    ├── repository/
    └── service/
```

Responsibilities: - **Entity:** JPA-mapped persistent entities. -
**Repository:** Spring Data JPA database access. - **Service:** business
logic, validation and transactions. - **Controller:** REST endpoints and
HTTP response codes. - **DTO:** request/response models; do not expose
persistence entities directly. - **Exception:** centralized exception
handling and consistent error responses. - **Config:** CORS and
application configuration.

Use constructor injection. Avoid putting business logic in controllers.
Avoid unnecessary abstractions.

## 8. REST API requirements

Provide CRUD endpoints for: - `/api/books` - `/api/members` -
`/api/book-copies` - `/api/loans` - `/api/reservations`

Each resource should provide, where appropriate: - `GET` collection -
`GET /{id}` - `POST` - `PUT /{id}` - `DELETE /{id}` only when safe, or a
documented deactivation operation

Add purpose-specific endpoints, for example: - `POST /api/loans/issue` -
`POST /api/loans/{loanId}/return` - `GET /api/loans/overdue` -
`GET /api/members/{memberId}/loans` - `POST /api/reservations` -
`POST /api/reservations/{reservationId}/cancel` - Catalogue search and
filtering endpoints

Choose and document exact request/response DTOs. Use suitable HTTP
status codes, including `201`, `200`, `204`, `400`, `404` and `409` as
appropriate. Do not return success for failed operations.

## 9. Database configuration

Create the database in MySQL Workbench:

``` sql
CREATE DATABASE library_management_db;
```

Configure the Spring Boot datasource using environment variables or a
local, uncommitted configuration. Never commit database passwords.

Example property names:

``` properties
spring.datasource.url=${DB_URL:jdbc:mysql://localhost:3306/library_management_db}
spring.datasource.username=${DB_USERNAME:root}
spring.datasource.password=${DB_PASSWORD}
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=true
```

For initial development, Antigravity may use a controlled
schema-generation strategy, but the final project must include a
reviewed `schema.sql` and the application must be able to start against
the documented schema. Do not use `create` or `create-drop` in the final
persistent setup.

Use InnoDB, primary keys, foreign keys, unique constraints and indexes
where appropriate. Include optional sample data in `sample-data.sql`.
Verify that records remain after restarting the backend.

## 10. Angular frontend

Use a clean feature-based structure, adapting to the installed Angular
version:

``` text
frontend/library-frontend/src/app/
├── core/
│   ├── services/
│   ├── models/
│   └── interceptors/
├── shared/
│   ├── components/
│   └── pipes/
├── features/
│   ├── dashboard/
│   ├── books/
│   ├── members/
│   ├── inventory/
│   ├── loans/
│   └── reservations/
├── layout/
│   ├── sidebar/
│   ├── header/
│   └── main-layout/
└── app.routes.ts
```

Use Angular HttpClient services for all API communication. Use typed
interfaces/models and reactive forms with validation. Keep API base URLs
in environment configuration.

### Required pages

-   Dashboard
-   Book catalogue
-   Book details
-   Add/edit book
-   Book-copy inventory
-   Member list
-   Member registration and profile
-   Issue book
-   Return book
-   Loan history
-   Overdue loans
-   Reservations

### Dashboard

Show useful figures calculated from backend data, such as total titles,
total copies, available copies, active loans, overdue loans and active
members. Do not hardcode dashboard statistics.

## 11. UI and UX direction

Create a modern premium library administration dashboard: -
Professional, restrained visual style. - Clear sidebar navigation and
top header. - Consistent typography, spacing, borders and button
styles. - Responsive desktop and mobile layouts. - Readable data tables
with search, sorting and filters. - Clear forms and validation
messages. - Confirmation before destructive or irreversible actions. -
Loading, empty, success and error states. - Accessible labels,
keyboard-friendly controls and sufficient contrast.

Avoid excessive gradients, decorative clutter and unnecessary animation.
Prioritize usability and a consistent design system.

## 12. Testing requirements

### Backend

-   Compile the Spring Boot project.
-   Add unit tests for important service rules.
-   Add integration tests for repository and API behavior where
    practical.
-   Test invalid inputs and not-found cases.
-   Test transactional issue/return behavior.

### Postman

Create a collection covering: 1. Create a book. 2. Retrieve and search
books. 3. Update a book. 4. Create book copies. 5. Register a member. 6.
Issue an available copy. 7. Attempt to issue the same copy again; verify
rejection. 8. Return the loan. 9. Verify copy availability. 10. Create
and cancel a reservation. 11. Retrieve member loan history. 12. Retrieve
overdue loans. 13. Test invalid IDs and invalid request bodies.

### End-to-end

-   Start MySQL.
-   Start Spring Boot from IntelliJ IDEA.
-   Start Angular from the frontend terminal.
-   Verify frontend requests reach the real backend.
-   Verify changes are persisted in MySQL.
-   Restart the backend and verify persistence.

## 13. Documentation and submission evidence

Prepare: - Root `README.md` with prerequisites, setup and run
instructions. - `database/schema.sql`. - `database/sample-data.sql`. -
ER diagram showing all five entities and relationships. - API endpoint
documentation with example requests and responses. - Postman
collection. - Testing report with expected and actual results. -
Screenshot checklist.

Capture genuine screenshots of: 1. Workspace/project structure. 2.
Dashboard populated from the API. 3. Book creation. 4. Catalogue search
and book details. 5. Book update. 6. Safe delete/deactivation operation.
7. Member registration and listing. 8. Book-copy inventory. 9. Issue and
return workflows. 10. Reservation workflow. 11. Postman requests and
responses. 12. MySQL tables and persisted rows.

Do not fabricate screenshots or test results.

## 14. Mandatory phased implementation

### Phase 1 --- Requirement analysis and architecture

-   Inspect the workspace.
-   Confirm technology versions and assumptions.
-   Create the folder structure.
-   Document entities, relationships, API plan and implementation
    sequence.
-   Identify any requirements that need clarification.
-   Do not implement the full application yet.

### Phase 2 --- Database

-   Create reviewed schema and ER diagram.
-   Define constraints, foreign keys and indexes.
-   Add optional sample data.
-   Verify the schema in MySQL Workbench.

### Phase 3 --- Spring Boot foundation

-   Create/configure the backend.
-   Configure MySQL connection.
-   Implement entities, enums, repositories and DTOs.
-   Verify the application starts.

### Phase 4 --- Backend features

-   Implement services and business rules.
-   Implement controllers and exception handling.
-   Add tests.
-   Verify endpoints in Postman.

### Phase 5 --- Angular foundation and UI

-   Create Angular application.
-   Implement layout, navigation and design system.
-   Create feature pages and reusable components.
-   Use realistic loading and empty states, not fake persisted data.

### Phase 6 --- API integration

-   Connect every feature to Spring Boot.
-   Implement forms, validation, search and filters.
-   Handle API errors and loading states.
-   Confirm no final feature relies on mock data.

### Phase 7 --- System testing

-   Run backend, frontend and database together.
-   Execute the complete test scenarios.
-   Fix issues and rerun affected tests.
-   Verify persistence after restart.

### Phase 8 --- Submission

-   Complete README and technical documentation.
-   Export Postman collection.
-   Capture genuine screenshots.
-   Verify the repository contains no credentials or generated build
    clutter.

## 15. Antigravity operating instructions

Follow these rules throughout development:

1.  Work on one phase at a time.
2.  At the start of a phase, inspect the current workspace and relevant
    files.
3.  Before editing, explain the intended changes briefly.
4.  Implement the phase completely before moving on.
5.  After implementation, list files created or modified.
6.  Run compilation, linting and relevant tests.
7.  Fix errors before declaring the phase complete.
8.  Never claim a test passed unless it was actually executed and
    passed.
9.  Never overwrite working code without inspecting it.
10. Keep secrets out of source control.
11. Do not silently change the specified stack or core entities.
12. If a requirement is unclear, state the ambiguity and ask before
    making a consequential assumption.
13. Do not proceed to the next phase until the user approves the current
    phase.

## 16. Start instruction

Begin with **Phase 1 only**.

Inspect the workspace, confirm the available project environment,
produce the architecture and implementation plan, and identify any
missing decisions. Do not generate all application code in the first
step.

At the end, provide: - Architecture summary. - Proposed folder
structure. - Entity relationship summary. - API plan. - Phase 1 files
created. - Risks or decisions requiring approval.

Wait for the user's approval before starting Phase 2.
