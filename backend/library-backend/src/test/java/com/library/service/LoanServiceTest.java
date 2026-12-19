package com.library.service;

import com.library.config.LibraryProperties;
import com.library.dto.request.IssueLoanRequest;
import com.library.dto.request.ReturnLoanRequest;
import com.library.dto.response.LoanResponse;
import com.library.entity.*;
import com.library.exception.BusinessRuleException;
import com.library.repository.BookCopyRepository;
import com.library.repository.LoanRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class LoanServiceTest {

    @Mock
    private LoanRepository loanRepository;
    @Mock
    private BookCopyRepository bookCopyRepository;
    @Mock
    private BookCopyService bookCopyService;
    @Mock
    private MemberService memberService;

    private LoanService loanService;
    private Member activeMember;
    private BookCopy availableCopy;

    @BeforeEach
    void setUp() {
        LibraryProperties properties = new LibraryProperties();
        properties.getLoan().setDefaultDurationDays(14);
        loanService = new LoanService(loanRepository, bookCopyRepository, bookCopyService, memberService, properties);

        Book book = new Book();
        book.setBookId(1L);
        book.setTitle("Clean Code");
        book.setIsbn("978-0132350884");
        book.setActive(true);

        availableCopy = new BookCopy();
        availableCopy.setCopyId(10L);
        availableCopy.setBook(book);
        availableCopy.setAccessionNumber("ACC-1001");
        availableCopy.setCopyStatus(CopyStatus.AVAILABLE);

        activeMember = new Member();
        activeMember.setMemberId(100L);
        activeMember.setMembershipNumber("MEM-2026-001");
        activeMember.setFullName("Aarav Sharma");
        activeMember.setMemberStatus(MemberStatus.ACTIVE);
    }

    @Test
    void issueLoan_succeedsForActiveMemberAndAvailableCopy() {
        when(memberService.findMemberEntity(100L)).thenReturn(activeMember);
        when(bookCopyService.findCopyEntity(10L)).thenReturn(availableCopy);
        when(loanRepository.existsByBookCopyCopyIdAndLoanStatusIn(eq(10L), anyCollection())).thenReturn(false);
        when(loanRepository.save(any(Loan.class))).thenAnswer(inv -> {
            Loan saved = inv.getArgument(0);
            saved.setLoanId(1L);
            return saved;
        });

        IssueLoanRequest request = new IssueLoanRequest();
        request.setCopyId(10L);
        request.setMemberId(100L);
        request.setIssueDate(LocalDate.now());

        LoanResponse response = loanService.issueLoan(request);

        assertEquals(LoanStatus.ACTIVE, response.loanStatus());
        assertEquals(CopyStatus.ISSUED, availableCopy.getCopyStatus());
        assertEquals(LocalDate.now().plusDays(14), response.dueDate());
        verify(bookCopyRepository).save(availableCopy);
        verify(loanRepository).save(any(Loan.class));
    }

    @Test
    void issueLoan_rejectsInactiveMember() {
        activeMember.setMemberStatus(MemberStatus.INACTIVE);
        when(memberService.findMemberEntity(100L)).thenReturn(activeMember);

        IssueLoanRequest request = new IssueLoanRequest();
        request.setCopyId(10L);
        request.setMemberId(100L);

        assertThrows(BusinessRuleException.class, () -> loanService.issueLoan(request));
        verify(loanRepository, never()).save(any());
    }

    @Test
    void issueLoan_rejectsUnavailableCopy() {
        availableCopy.setCopyStatus(CopyStatus.ISSUED);
        when(memberService.findMemberEntity(100L)).thenReturn(activeMember);
        when(bookCopyService.findCopyEntity(10L)).thenReturn(availableCopy);

        IssueLoanRequest request = new IssueLoanRequest();
        request.setCopyId(10L);
        request.setMemberId(100L);

        assertThrows(BusinessRuleException.class, () -> loanService.issueLoan(request));
        verify(loanRepository, never()).save(any());
    }

    @Test
    void issueLoan_rejectsDueDateBeforeIssueDate() {
        when(memberService.findMemberEntity(100L)).thenReturn(activeMember);
        when(bookCopyService.findCopyEntity(10L)).thenReturn(availableCopy);
        when(loanRepository.existsByBookCopyCopyIdAndLoanStatusIn(eq(10L), anyCollection())).thenReturn(false);

        IssueLoanRequest request = new IssueLoanRequest();
        request.setCopyId(10L);
        request.setMemberId(100L);
        request.setIssueDate(LocalDate.of(2026, 12, 10));
        request.setDueDate(LocalDate.of(2026, 12, 5));

        assertThrows(BusinessRuleException.class, () -> loanService.issueLoan(request));
    }

    @Test
    void returnLoan_updatesLoanAndRestoresCopyAvailability() {
        availableCopy.setCopyStatus(CopyStatus.ISSUED);
        Loan loan = new Loan();
        loan.setLoanId(5L);
        loan.setLoanNumber("LN-2026-0001");
        loan.setBookCopy(availableCopy);
        loan.setMember(activeMember);
        loan.setIssueDate(LocalDate.now().minusDays(5));
        loan.setDueDate(LocalDate.now().plusDays(9));
        loan.setLoanStatus(LoanStatus.ACTIVE);

        when(loanRepository.findById(5L)).thenReturn(Optional.of(loan));
        when(loanRepository.save(any(Loan.class))).thenAnswer(inv -> inv.getArgument(0));

        ReturnLoanRequest request = new ReturnLoanRequest();
        request.setReturnDate(LocalDate.now());

        LoanResponse response = loanService.returnLoan(5L, request);

        assertEquals(LoanStatus.RETURNED, response.loanStatus());
        assertEquals(CopyStatus.AVAILABLE, availableCopy.getCopyStatus());
        assertNotNull(response.returnDate());
    }

    @Test
    void returnLoan_rejectsAlreadyReturnedLoan() {
        Loan loan = new Loan();
        loan.setLoanId(5L);
        loan.setLoanNumber("LN-2026-0001");
        loan.setLoanStatus(LoanStatus.RETURNED);

        when(loanRepository.findById(5L)).thenReturn(Optional.of(loan));

        assertThrows(BusinessRuleException.class, () -> loanService.returnLoan(5L, null));
    }
}
