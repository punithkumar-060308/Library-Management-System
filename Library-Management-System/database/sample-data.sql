-- ============================================================================
-- Library Catalog, Membership and Lending System
-- Optional Sample Data (MySQL 8)
-- Run AFTER schema.sql
-- ============================================================================

USE library_management_db;

-- ----------------------------------------------------------------------------
-- 1. Books
-- ----------------------------------------------------------------------------
INSERT INTO books (isbn, title, author, publisher, category, publication_year, active) VALUES
('978-0132350884', 'Clean Code', 'Robert C. Martin', 'Prentice Hall', 'Software Engineering', 2008, TRUE),
('978-0134685991', 'Effective Java', 'Joshua Bloch', 'Addison-Wesley', 'Programming', 2018, TRUE),
('978-1491950357', 'Designing Data-Intensive Applications', 'Martin Kleppmann', 'O''Reilly Media', 'Databases', 2017, TRUE),
('978-0201633610', 'Design Patterns', 'Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides', 'Addison-Wesley', 'Software Engineering', 1994, TRUE),
('978-0135957059', 'The Pragmatic Programmer', 'David Thomas, Andrew Hunt', 'Addison-Wesley', 'Software Engineering', 2019, TRUE);

-- ----------------------------------------------------------------------------
-- 2. Members
-- ----------------------------------------------------------------------------
INSERT INTO members (membership_number, full_name, email, phone, join_date, member_status) VALUES
('MEM-2026-001', 'Aarav Sharma', 'aarav.sharma@example.com', '+91-9876543210', '2026-01-15', 'ACTIVE'),
('MEM-2026-002', 'Priya Nair', 'priya.nair@example.com', '+91-9876543211', '2026-02-10', 'ACTIVE'),
('MEM-2026-003', 'Rohan Verma', 'rohan.verma@example.com', '+91-9876543212', '2026-03-05', 'ACTIVE'),
('MEM-2026-004', 'Meera Iyer', 'meera.iyer@example.com', '+91-9876543213', '2025-11-20', 'INACTIVE');

-- ----------------------------------------------------------------------------
-- 3. Book Copies
-- Note: Book 3 ("Designing Data-Intensive Applications") has its only copy ISSUED
--       so reservation rules can be demonstrated immediately.
-- ----------------------------------------------------------------------------
INSERT INTO book_copies (book_id, accession_number, shelf_location, copy_status, condition_notes) VALUES
(1, 'ACC-1001', 'A1-S1', 'AVAILABLE', 'Good condition'),
(1, 'ACC-1002', 'A1-S1', 'ISSUED',    'Minor wear on cover'),
(2, 'ACC-2001', 'A1-S2', 'AVAILABLE', 'Like new'),
(3, 'ACC-3001', 'B2-S1', 'ISSUED',    'Good condition'),
(4, 'ACC-4001', 'A2-S3', 'AVAILABLE', 'Hardcover, good condition'),
(5, 'ACC-5001', 'A2-S4', 'MAINTENANCE', 'Rebinding spine');

-- ----------------------------------------------------------------------------
-- 4. Loans
-- ----------------------------------------------------------------------------
INSERT INTO loans (loan_number, copy_id, member_id, issue_date, due_date, return_date, loan_status) VALUES
('LN-2026-0001', 1, 1, '2026-10-01', '2026-10-15', '2026-10-12', 'RETURNED'),
('LN-2026-0002', 2, 2, '2026-12-01', '2026-12-15', NULL,         'ACTIVE'),
('LN-2026-0003', 4, 3, '2026-11-15', '2026-11-29', NULL,         'OVERDUE');

-- ----------------------------------------------------------------------------
-- 5. Reservations
-- ----------------------------------------------------------------------------
INSERT INTO reservations (book_id, member_id, reservation_date, expiry_date, reservation_status) VALUES
(3, 1, '2026-12-05', '2026-12-19', 'ACTIVE'),
(1, 3, '2026-10-05', '2026-10-12', 'CANCELLED');
