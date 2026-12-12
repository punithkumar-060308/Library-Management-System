package com.library.service;

import com.library.dto.request.BookCopyRequest;
import com.library.dto.response.BookCopyResponse;
import com.library.entity.Book;
import com.library.entity.BookCopy;
import com.library.entity.CopyStatus;
import com.library.exception.BusinessRuleException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.BookCopyRepository;
import com.library.repository.LoanRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BookCopyService {

    private final BookCopyRepository bookCopyRepository;
    private final BookService bookService;
    private final LoanRepository loanRepository;

    public BookCopyService(BookCopyRepository bookCopyRepository,
                           BookService bookService,
                           LoanRepository loanRepository) {
        this.bookCopyRepository = bookCopyRepository;
        this.bookService = bookService;
        this.loanRepository = loanRepository;
    }

    @Transactional(readOnly = true)
    public List<BookCopyResponse> searchCopies(Long bookId, CopyStatus status, String query) {
        String normalizedQuery = (query == null || query.isBlank()) ? null : query.trim();
        return bookCopyRepository.searchCopies(bookId, status, normalizedQuery)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public BookCopyResponse getCopyById(Long copyId) {
        return toResponse(findCopyEntity(copyId));
    }

    @Transactional
    public BookCopyResponse createCopy(BookCopyRequest request) {
        String accession = request.getAccessionNumber().trim();
        if (bookCopyRepository.existsByAccessionNumber(accession)) {
            throw new BusinessRuleException("Accession number '" + accession + "' already exists");
        }

        Book book = bookService.findBookEntity(request.getBookId());
        if (!book.isActive()) {
            throw new BusinessRuleException("Cannot add a physical copy to an inactive book");
        }

        CopyStatus initialStatus = request.getCopyStatus() != null ? request.getCopyStatus() : CopyStatus.AVAILABLE;
        if (initialStatus == CopyStatus.ISSUED) {
            throw new BusinessRuleException(
                    "New copy cannot be created directly as ISSUED; use the loan issue endpoint",
                    HttpStatus.BAD_REQUEST);
        }

        BookCopy copy = new BookCopy();
        copy.setBook(book);
        copy.setAccessionNumber(accession);
        copy.setShelfLocation(trimToNull(request.getShelfLocation()));
        copy.setCopyStatus(initialStatus);
        copy.setConditionNotes(trimToNull(request.getConditionNotes()));

        return toResponse(bookCopyRepository.save(copy));
    }

    @Transactional
    public BookCopyResponse updateCopy(Long copyId, BookCopyRequest request) {
        BookCopy copy = findCopyEntity(copyId);
        String accession = request.getAccessionNumber().trim();
        if (bookCopyRepository.existsByAccessionNumberAndCopyIdNot(accession, copyId)) {
            throw new BusinessRuleException("Another copy already uses accession number '" + accession + "'");
        }

        if (!copy.getBook().getBookId().equals(request.getBookId())) {
            Book book = bookService.findBookEntity(request.getBookId());
            copy.setBook(book);
        }

        if (request.getCopyStatus() != null && request.getCopyStatus() != copy.getCopyStatus()) {
            if (copy.getCopyStatus() == CopyStatus.ISSUED || request.getCopyStatus() == CopyStatus.ISSUED) {
                throw new BusinessRuleException(
                        "ISSUED status can only be changed through loan issue and return operations");
            }
            copy.setCopyStatus(request.getCopyStatus());
        }

        copy.setAccessionNumber(accession);
        copy.setShelfLocation(trimToNull(request.getShelfLocation()));
        copy.setConditionNotes(trimToNull(request.getConditionNotes()));

        return toResponse(bookCopyRepository.save(copy));
    }

    @Transactional
    public void deleteCopy(Long copyId) {
        BookCopy copy = findCopyEntity(copyId);
        if (loanRepository.existsByBookCopyCopyId(copyId)) {
            throw new BusinessRuleException(
                    "Cannot delete copy with loan history. Update its status to RETIRED instead.");
        }
        bookCopyRepository.delete(copy);
    }

    public BookCopy findCopyEntity(Long copyId) {
        return bookCopyRepository.findById(copyId)
                .orElseThrow(() -> new ResourceNotFoundException("Book copy not found with id: " + copyId));
    }

    private BookCopyResponse toResponse(BookCopy copy) {
        Book book = copy.getBook();
        return new BookCopyResponse(
                copy.getCopyId(),
                book.getBookId(),
                book.getTitle(),
                book.getIsbn(),
                copy.getAccessionNumber(),
                copy.getShelfLocation(),
                copy.getCopyStatus(),
                copy.getConditionNotes()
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
