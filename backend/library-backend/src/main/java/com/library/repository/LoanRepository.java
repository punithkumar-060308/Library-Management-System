package com.library.repository;

import com.library.entity.Loan;
import com.library.entity.LoanStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;

public interface LoanRepository extends JpaRepository<Loan, Long> {

    boolean existsByBookCopyCopyId(Long copyId);

    boolean existsByBookCopyCopyIdAndLoanStatusIn(Long copyId, Collection<LoanStatus> statuses);

    boolean existsByMemberMemberId(Long memberId);

    long countByLoanStatusIn(Collection<LoanStatus> statuses);

    @Query("""
            SELECT COUNT(l) FROM Loan l
            WHERE l.returnDate IS NULL
              AND (l.loanStatus = com.library.entity.LoanStatus.OVERDUE OR l.dueDate < :today)
            """)
    long countOverdueLoans(@Param("today") LocalDate today);

    @Query("""
            SELECT l FROM Loan l
            JOIN FETCH l.bookCopy c
            JOIN FETCH c.book b
            JOIN FETCH l.member m
            WHERE (:status IS NULL OR l.loanStatus = :status)
              AND (:memberId IS NULL OR m.memberId = :memberId)
              AND (:copyId IS NULL OR c.copyId = :copyId)
            ORDER BY l.issueDate DESC, l.loanId DESC
            """)
    List<Loan> searchLoans(@Param("status") LoanStatus status,
                           @Param("memberId") Long memberId,
                           @Param("copyId") Long copyId);

    @Query("""
            SELECT l FROM Loan l
            JOIN FETCH l.bookCopy c
            JOIN FETCH c.book b
            JOIN FETCH l.member m
            WHERE l.returnDate IS NULL
              AND (l.loanStatus = com.library.entity.LoanStatus.OVERDUE OR l.dueDate < :today)
            ORDER BY l.dueDate ASC
            """)
    List<Loan> findOverdueLoans(@Param("today") LocalDate today);

    @Query("""
            SELECT l FROM Loan l
            JOIN FETCH l.bookCopy c
            JOIN FETCH c.book b
            JOIN FETCH l.member m
            WHERE m.memberId = :memberId
            ORDER BY l.issueDate DESC, l.loanId DESC
            """)
    List<Loan> findByMemberIdWithDetails(@Param("memberId") Long memberId);
}
