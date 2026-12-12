# API Documentation

Base URL: `http://localhost:8080/api`

All error responses follow a consistent JSON structure:
```json
{
  "timestamp": "2026-12-12T10:30:00Z",
  "status": 409,
  "error": "Conflict",
  "message": "Copy 'ACC-1001' is not available for issue (current status: ISSUED)",
  "path": "/api/loans/issue",
  "fieldErrors": null
}
```

---

## 1. Dashboard

### `GET /api/dashboard/summary`
Returns live counts calculated from MySQL.
- **200 OK**:
```json
{
  "totalTitles": 5,
  "totalCopies": 6,
  "availableCopies": 3,
  "activeLoans": 2,
  "overdueLoans": 1,
  "activeMembers": 3,
  "activeReservations": 1
}
```

---

## 2. Books (`/api/books`)

| Method | Endpoint | Description | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/books?query=&category=&activeOnly=false` | List/search books | `200` |
| `GET` | `/api/books/{id}` | Get book by ID | `200`, `404` |
| `POST` | `/api/books` | Create book | `201`, `400`, `409` |
| `PUT` | `/api/books/{id}` | Update book | `200`, `400`, `404`, `409` |
| `PATCH` | `/api/books/{id}/deactivate` | Deactivate book | `200`, `404` |
| `DELETE` | `/api/books/{id}` | Delete book (only if no copies/reservations) | `204`, `404`, `409` |

**Example `POST /api/books` Request:**
```json
{
  "isbn": "978-0137081073",
  "title": "The Clean Coder",
  "author": "Robert C. Martin",
  "publisher": "Prentice Hall",
  "category": "Software Engineering",
  "publicationYear": 2011
}
```

---

## 3. Book Copies (`/api/book-copies`)

| Method | Endpoint | Description | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/book-copies?bookId=&status=&query=` | List/filter copies | `200` |
| `GET` | `/api/book-copies/{id}` | Get copy by ID | `200`, `404` |
| `POST` | `/api/book-copies` | Add physical copy | `201`, `400`, `404`, `409` |
| `PUT` | `/api/book-copies/{id}` | Update copy details/status | `200`, `400`, `404`, `409` |
| `DELETE` | `/api/book-copies/{id}` | Delete copy (only if no loan history) | `204`, `404`, `409` |

---

## 4. Members (`/api/members`)

| Method | Endpoint | Description | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/members?query=&status=` | List/search members | `200` |
| `GET` | `/api/members/{id}` | Get member profile | `200`, `404` |
| `GET` | `/api/members/{memberId}/loans` | Get member loan history | `200`, `404` |
| `POST` | `/api/members` | Register member | `201`, `400`, `409` |
| `PUT` | `/api/members/{id}` | Update member | `200`, `400`, `404`, `409` |
| `PATCH` | `/api/members/{id}/deactivate` | Deactivate member | `200`, `404` |

---

## 5. Loans (`/api/loans`)

| Method | Endpoint | Description | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/loans?status=&memberId=&copyId=` | List/filter loans | `200` |
| `GET` | `/api/loans/{id}` | Get loan by ID | `200`, `404` |
| `GET` | `/api/loans/overdue` | List overdue active loans | `200` |
| `POST` | `/api/loans/issue` | Issue copy to active member (`@Transactional`) | `201`, `400`, `404`, `409` |
| `POST` | `/api/loans/{loanId}/return` | Return loan & restore copy (`@Transactional`) | `200`, `400`, `404`, `409` |

**Example `POST /api/loans/issue` Request:**
```json
{
  "copyId": 1,
  "memberId": 1
}
```

---

## 6. Reservations (`/api/reservations`)

| Method | Endpoint | Description | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/reservations?status=&bookId=&memberId=` | List/filter reservations | `200` |
| `GET` | `/api/reservations/{id}` | Get reservation by ID | `200`, `404` |
| `POST` | `/api/reservations` | Reserve book (when 0 copies available) | `201`, `400`, `404`, `409` |
| `POST` | `/api/reservations/{reservationId}/cancel` | Cancel active reservation | `200`, `404`, `409` |
