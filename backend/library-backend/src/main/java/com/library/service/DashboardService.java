package com.library.service;

import com.library.dto.response.DashboardSummaryResponse;
import com.library.entity.CopyStatus;
import com.library.entity.LoanStatus;
import com.library.entity.MemberStatus;
import com.library.entity.ReservationStatus;
import com.library.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class DashboardService {

    private final BookRepository bookRepository;
    private final BookCopyRepository bookCopyRepository;
    private final LoanRepository loanRepository;
    private final MemberRepository memberRepository;
    private final ReservationRepository reservationRepository;

    public DashboardService(BookRepository bookRepository,
                            BookCopyRepository bookCopyRepository,
                            LoanRepository loanRepository,
                            MemberRepository memberRepository,
                            ReservationRepository reservationRepository) {
        this.bookRepository = bookRepository;
        this.bookCopyRepository = bookCopyRepository;
        this.loanRepository = loanRepository;
        this.memberRepository = memberRepository;
        this.reservationRepository = reservationRepository;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getSummary() {
        LocalDate today = LocalDate.now();
        long totalTitles = bookRepository.countByActiveTrue();
        long totalCopies = bookCopyRepository.count();
        long availableCopies = bookCopyRepository.countByCopyStatus(CopyStatus.AVAILABLE);
        long activeLoans = loanRepository.countByLoanStatusIn(List.of(LoanStatus.ACTIVE, LoanStatus.OVERDUE));
        long overdueLoans = loanRepository.countOverdueLoans(today);
        long activeMembers = memberRepository.countByMemberStatus(MemberStatus.ACTIVE);
        long activeReservations = reservationRepository
                .countByReservationStatusAndExpiryDateGreaterThanEqual(ReservationStatus.ACTIVE, today);

        return new DashboardSummaryResponse(
                totalTitles,
                totalCopies,
                availableCopies,
                activeLoans,
                overdueLoans,
                activeMembers,
                activeReservations
        );
    }
}
