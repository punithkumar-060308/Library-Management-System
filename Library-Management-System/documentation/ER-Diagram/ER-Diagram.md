# Entity-Relationship Diagram

## Overview

The database `library_management_db` consists of five core InnoDB tables: `books`, `members`, `book_copies`, `loans`, and `reservations`. All foreign keys use `ON DELETE RESTRICT` and `ON UPDATE CASCADE` to preserve historical lending and reservation records.

## Diagram

```mermaid
erDiagram
    BOOKS {
        BIGINT book_id PK
        VARCHAR isbn UK
        VARCHAR title
        VARCHAR author
        VARCHAR publisher
        VARCHAR category
        INT publication_year
        BOOLEAN active
    }

    MEMBERS {
        BIGINT member_id PK
        VARCHAR membership_number UK
        VARCHAR full_name
        VARCHAR email UK
        VARCHAR phone
        DATE join_date
        VARCHAR member_status
    }

    BOOK_COPIES {
        BIGINT copy_id PK
        BIGINT book_id FK
        VARCHAR accession_number UK
        VARCHAR shelf_location
        VARCHAR copy_status
        VARCHAR condition_notes
    }

    LOANS {
        BIGINT loan_id PK
        VARCHAR loan_number UK
        BIGINT copy_id FK
        BIGINT member_id FK
        DATE issue_date
        DATE due_date
        DATE return_date
        VARCHAR loan_status
    }

    RESERVATIONS {
        BIGINT reservation_id PK
        BIGINT book_id FK
        BIGINT member_id FK
        DATE reservation_date
        DATE expiry_date
        VARCHAR reservation_status
    }

    BOOKS ||--o{ BOOK_COPIES : "has copies"
    BOOK_COPIES ||--o{ LOANS : "lent in"
    MEMBERS ||--o{ LOANS : "borrows"
    BOOKS ||--o{ RESERVATIONS : "reserved for"
    MEMBERS ||--o{ RESERVATIONS : "places"
```

## Cardinality & Integrity Rules

- **Book → BookCopy (`1:N`)**: One book title can have zero or more physical copies (`book_copies.book_id -> books.book_id`).
- **BookCopy → Loan (`1:N`)**: Each physical copy can have many historical loan records (`loans.copy_id -> book_copies.copy_id`). Only one `ACTIVE` or `OVERDUE` loan may exist per copy at a time (enforced in the service layer).
- **Member → Loan (`1:N`)**: A member can have many loan records (`loans.member_id -> members.member_id`). Only `ACTIVE` members may borrow books.
- **Book → Reservation (`1:N`)**: A book can have many reservation records (`reservations.book_id -> books.book_id`).
- **Member → Reservation (`1:N`)**: A member can have many reservation records (`reservations.member_id -> members.member_id`). A member cannot have duplicate `ACTIVE` reservations for the same book.
