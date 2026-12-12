package com.library.dto.response;

import com.library.entity.LoanStatus;

import java.time.LocalDate;

public record LoanResponse(
        Long loanId,
        String loanNumber,
        Long copyId,
        String accessionNumber,
        Long bookId,
        String bookTitle,
        Long memberId,
        String membershipNumber,
        String memberName,
        LocalDate issueDate,
        LocalDate dueDate,
        LocalDate returnDate,
        LoanStatus loanStatus,
        boolean overdue
) {
}
