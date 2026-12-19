package com.library.service;

import com.library.dto.request.BookRequest;
import com.library.dto.response.BookResponse;
import com.library.entity.Book;
import com.library.entity.CopyStatus;
import com.library.exception.BusinessRuleException;
import com.library.repository.BookCopyRepository;
import com.library.repository.BookRepository;
import com.library.repository.ReservationRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookServiceTest {

    @Mock
    private BookRepository bookRepository;
    @Mock
    private BookCopyRepository bookCopyRepository;
    @Mock
    private ReservationRepository reservationRepository;

    private BookService bookService;

    @BeforeEach
    void setUp() {
        bookService = new BookService(bookRepository, bookCopyRepository, reservationRepository);
    }

    @Test
    void createBook_rejectsDuplicateIsbn() {
        when(bookRepository.existsByIsbn("978-0132350884")).thenReturn(true);

        BookRequest request = new BookRequest();
        request.setIsbn("978-0132350884");
        request.setTitle("Clean Code");
        request.setAuthor("Robert C. Martin");

        assertThrows(BusinessRuleException.class, () -> bookService.createBook(request));
        verify(bookRepository, never()).save(any());
    }

    @Test
    void deleteBook_rejectsWhenCopiesExist() {
        Book book = new Book();
        book.setBookId(1L);
        when(bookRepository.findById(1L)).thenReturn(Optional.of(book));
        when(bookCopyRepository.existsByBookBookId(1L)).thenReturn(true);

        assertThrows(BusinessRuleException.class, () -> bookService.deleteBook(1L));
        verify(bookRepository, never()).delete(any());
    }

    @Test
    void deactivateBook_setsActiveFalse() {
        Book book = new Book();
        book.setBookId(1L);
        book.setIsbn("978-0132350884");
        book.setTitle("Clean Code");
        book.setAuthor("Robert C. Martin");
        book.setActive(true);

        when(bookRepository.findById(1L)).thenReturn(Optional.of(book));
        when(bookRepository.save(any(Book.class))).thenAnswer(inv -> inv.getArgument(0));
        when(bookCopyRepository.countByBookBookId(1L)).thenReturn(2L);
        when(bookCopyRepository.countByBookBookIdAndCopyStatus(1L, CopyStatus.AVAILABLE)).thenReturn(1L);

        BookResponse response = bookService.deactivateBook(1L);

        assertFalse(response.active());
        assertEquals(2L, response.totalCopies());
        assertEquals(1L, response.availableCopies());
    }
}
