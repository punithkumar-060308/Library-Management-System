-- ============================================================================
-- Library Catalog, Membership and Lending System
-- Database Schema (MySQL 8 / InnoDB)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS library_management_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE library_management_db;

-- ----------------------------------------------------------------------------
-- 1. Books
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS books (
    book_id          BIGINT       NOT NULL AUTO_INCREMENT,
    isbn             VARCHAR(20)  NOT NULL,
    title            VARCHAR(255) NOT NULL,
    author           VARCHAR(255) NOT NULL,
    publisher        VARCHAR(150) NULL,
    category         VARCHAR(100) NULL,
    publication_year INT          NULL,
    active           BOOLEAN      NOT NULL DEFAULT TRUE,

    CONSTRAINT pk_books PRIMARY KEY (book_id),
    CONSTRAINT uk_books_isbn UNIQUE (isbn),
    CONSTRAINT chk_books_pub_year CHECK (publication_year IS NULL OR (publication_year >= 1000 AND publication_year <= 2100))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_books_title    ON books (title);
CREATE INDEX idx_books_author   ON books (author);
CREATE INDEX idx_books_category ON books (category);
CREATE INDEX idx_books_active   ON books (active);

-- ----------------------------------------------------------------------------
-- 2. Members
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS members (
    member_id         BIGINT       NOT NULL AUTO_INCREMENT,
    membership_number VARCHAR(30)  NOT NULL,
    full_name         VARCHAR(150) NOT NULL,
    email             VARCHAR(150) NOT NULL,
    phone             VARCHAR(30)  NULL,
    join_date         DATE         NOT NULL,
    member_status     VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE',

    CONSTRAINT pk_members PRIMARY KEY (member_id),
    CONSTRAINT uk_members_membership_number UNIQUE (membership_number),
    CONSTRAINT uk_members_email UNIQUE (email),
    CONSTRAINT chk_members_status CHECK (member_status IN ('ACTIVE', 'INACTIVE', 'SUSPENDED'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_members_full_name ON members (full_name);
CREATE INDEX idx_members_status    ON members (member_status);

-- ----------------------------------------------------------------------------
-- 3. Book Copies
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS book_copies (
    copy_id          BIGINT       NOT NULL AUTO_INCREMENT,
    book_id          BIGINT       NOT NULL,
    accession_number VARCHAR(50)  NOT NULL,
    shelf_location   VARCHAR(100) NULL,
    copy_status      VARCHAR(20)  NOT NULL DEFAULT 'AVAILABLE',
    condition_notes  VARCHAR(500) NULL,

    CONSTRAINT pk_book_copies PRIMARY KEY (copy_id),
    CONSTRAINT uk_book_copies_accession_number UNIQUE (accession_number),
    CONSTRAINT fk_book_copies_book FOREIGN KEY (book_id)
        REFERENCES books (book_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT chk_book_copies_status CHECK (copy_status IN ('AVAILABLE', 'ISSUED', 'MAINTENANCE', 'LOST', 'RETIRED'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_book_copies_book_id ON book_copies (book_id);
CREATE INDEX idx_book_copies_status  ON book_copies (copy_status);

-- ----------------------------------------------------------------------------
-- 4. Loans
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS loans (
    loan_id     BIGINT      NOT NULL AUTO_INCREMENT,
    loan_number VARCHAR(40) NOT NULL,
    copy_id     BIGINT      NOT NULL,
    member_id   BIGINT      NOT NULL,
    issue_date  DATE        NOT NULL,
    due_date    DATE        NOT NULL,
    return_date DATE        NULL,
    loan_status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',

    CONSTRAINT pk_loans PRIMARY KEY (loan_id),
    CONSTRAINT uk_loans_loan_number UNIQUE (loan_number),
    CONSTRAINT fk_loans_copy FOREIGN KEY (copy_id)
        REFERENCES book_copies (copy_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT fk_loans_member FOREIGN KEY (member_id)
        REFERENCES members (member_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT chk_loans_dates CHECK (due_date >= issue_date),
    CONSTRAINT chk_loans_return_date CHECK (return_date IS NULL OR return_date >= issue_date),
    CONSTRAINT chk_loans_status CHECK (loan_status IN ('ACTIVE', 'RETURNED', 'OVERDUE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_loans_copy_id   ON loans (copy_id);
CREATE INDEX idx_loans_member_id ON loans (member_id);
CREATE INDEX idx_loans_status    ON loans (loan_status);
CREATE INDEX idx_loans_due_date  ON loans (due_date);

-- ----------------------------------------------------------------------------
-- 5. Reservations
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reservations (
    reservation_id     BIGINT      NOT NULL AUTO_INCREMENT,
    book_id            BIGINT      NOT NULL,
    member_id          BIGINT      NOT NULL,
    reservation_date   DATE        NOT NULL,
    expiry_date        DATE        NOT NULL,
    reservation_status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',

    CONSTRAINT pk_reservations PRIMARY KEY (reservation_id),
    CONSTRAINT fk_reservations_book FOREIGN KEY (book_id)
        REFERENCES books (book_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT fk_reservations_member FOREIGN KEY (member_id)
        REFERENCES members (member_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT chk_reservations_dates CHECK (expiry_date >= reservation_date),
    CONSTRAINT chk_reservations_status CHECK (reservation_status IN ('ACTIVE', 'FULFILLED', 'CANCELLED', 'EXPIRED'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_reservations_book_id   ON reservations (book_id);
CREATE INDEX idx_reservations_member_id ON reservations (member_id);
CREATE INDEX idx_reservations_status    ON reservations (reservation_status);
CREATE INDEX idx_reservations_expiry    ON reservations (expiry_date);
