package com.library.service;

import com.library.dto.request.BookRequest;
import com.library.dto.response.BookResponse;
import com.library.entity.Book;
import com.library.entity.CopyStatus;
import com.library.exception.BusinessRuleException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.BookCopyRepository;
import com.library.repository.BookRepository;
import com.library.repository.ReservationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BookService {

    private final BookRepository bookRepository;
    private final BookCopyRepository bookCopyRepository;
    private final ReservationRepository reservationRepository;

    public BookService(BookRepository bookRepository,
                       BookCopyRepository bookCopyRepository,
                       ReservationRepository reservationRepository) {
        this.bookRepository = bookRepository;
        this.bookCopyRepository = bookCopyRepository;
        this.reservationRepository = reservationRepository;
    }

    @Transactional(readOnly = true)
    public List<BookResponse> searchBooks(String query, String category, boolean activeOnly) {
        String normalizedQuery = trimToNull(query);
        String normalizedCategory = trimToNull(category);
        return bookRepository.searchBooks(normalizedQuery, normalizedCategory, activeOnly)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public BookResponse getBookById(Long bookId) {
        return toResponse(findBookEntity(bookId));
    }

    @Transactional
    public BookResponse createBook(BookRequest request) {
        String isbn = request.getIsbn().trim();
        if (bookRepository.existsByIsbn(isbn)) {
            throw new BusinessRuleException("A book with ISBN '" + isbn + "' already exists");
        }

        Book book = new Book();
        applyRequest(book, request, isbn);
        return toResponse(bookRepository.save(book));
    }

    @Transactional
    public BookResponse updateBook(Long bookId, BookRequest request) {
        Book book = findBookEntity(bookId);
        String isbn = request.getIsbn().trim();
        if (bookRepository.existsByIsbnAndBookIdNot(isbn, bookId)) {
            throw new BusinessRuleException("Another book already uses ISBN '" + isbn + "'");
        }

        applyRequest(book, request, isbn);
        return toResponse(bookRepository.save(book));
    }

    @Transactional
    public BookResponse deactivateBook(Long bookId) {
        Book book = findBookEntity(bookId);
        book.setActive(false);
        return toResponse(bookRepository.save(book));
    }

    @Transactional
    public void deleteBook(Long bookId) {
        Book book = findBookEntity(bookId);
        if (bookCopyRepository.existsByBookBookId(bookId) || reservationRepository.existsByBookBookId(bookId)) {
            throw new BusinessRuleException(
                    "Cannot delete book with existing copies or reservation history. Deactivate it instead.");
        }
        bookRepository.delete(book);
    }

    public Book findBookEntity(Long bookId) {
        return bookRepository.findById(bookId)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + bookId));
    }

    private void applyRequest(Book book, BookRequest request, String isbn) {
        book.setIsbn(isbn);
        book.setTitle(request.getTitle().trim());
        book.setAuthor(request.getAuthor().trim());
        book.setPublisher(trimToNull(request.getPublisher()));
        book.setCategory(trimToNull(request.getCategory()));
        book.setPublicationYear(request.getPublicationYear());
        if (request.getActive() != null) {
            book.setActive(request.getActive());
        }
    }

    private BookResponse toResponse(Book book) {
        long totalCopies = bookCopyRepository.countByBookBookId(book.getBookId());
        long availableCopies = bookCopyRepository.countByBookBookIdAndCopyStatus(book.getBookId(), CopyStatus.AVAILABLE);
        return new BookResponse(
                book.getBookId(),
                book.getIsbn(),
                book.getTitle(),
                book.getAuthor(),
                book.getPublisher(),
                book.getCategory(),
                book.getPublicationYear(),
                book.isActive(),
                totalCopies,
                availableCopies
        );
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
