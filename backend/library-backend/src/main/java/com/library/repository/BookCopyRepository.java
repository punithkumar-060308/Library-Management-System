package com.library.repository;

import com.library.entity.BookCopy;
import com.library.entity.CopyStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface BookCopyRepository extends JpaRepository<BookCopy, Long> {

    boolean existsByAccessionNumber(String accessionNumber);

    boolean existsByAccessionNumberAndCopyIdNot(String accessionNumber, Long copyId);

    boolean existsByBookBookId(Long bookId);

    long countByBookBookId(Long bookId);

    long countByBookBookIdAndCopyStatus(Long bookId, CopyStatus copyStatus);

    long countByCopyStatus(CopyStatus copyStatus);

    List<BookCopy> findByBookBookIdOrderByAccessionNumberAsc(Long bookId);

    @Query("""
            SELECT c FROM BookCopy c JOIN FETCH c.book b
            WHERE (:bookId IS NULL OR b.bookId = :bookId)
              AND (:status IS NULL OR c.copyStatus = :status)
              AND (:query IS NULL OR :query = ''
                   OR LOWER(c.accessionNumber) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(b.title) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(c.shelfLocation) LIKE LOWER(CONCAT('%', :query, '%')))
            ORDER BY c.accessionNumber ASC
            """)
    List<BookCopy> searchCopies(@Param("bookId") Long bookId,
                                @Param("status") CopyStatus status,
                                @Param("query") String query);
}
