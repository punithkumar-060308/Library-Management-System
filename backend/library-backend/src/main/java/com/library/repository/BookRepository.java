package com.library.repository;

import com.library.entity.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BookRepository extends JpaRepository<Book, Long> {

    Optional<Book> findByIsbn(String isbn);

    boolean existsByIsbn(String isbn);

    boolean existsByIsbnAndBookIdNot(String isbn, Long bookId);

    long countByActiveTrue();

    @Query("""
            SELECT b FROM Book b
            WHERE (:activeOnly = false OR b.active = true)
              AND (:category IS NULL OR :category = '' OR LOWER(b.category) = LOWER(:category))
              AND (:query IS NULL OR :query = ''
                   OR LOWER(b.title) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(b.author) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(b.isbn) LIKE LOWER(CONCAT('%', :query, '%')))
            ORDER BY b.title ASC
            """)
    List<Book> searchBooks(@Param("query") String query,
                           @Param("category") String category,
                           @Param("activeOnly") boolean activeOnly);
}
