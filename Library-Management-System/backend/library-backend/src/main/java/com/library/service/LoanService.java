package com.library.service;

import com.library.config.LibraryProperties;
import com.library.dto.request.IssueLoanRequest;
import com.library.dto.request.ReturnLoanRequest;
import com.library.dto.response.LoanResponse;
import com.library.entity.*;
import com.library.exception.BusinessRuleException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.BookCopyRepository;
import com.library.repository.LoanRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class LoanService {

    private static final List<LoanStatus> OPEN_LOAN_STATUSES = List.of(LoanStatus.ACTIVE, LoanStatus.OVERDUE);

    private final LoanRepository loanRepository;
    private final BookCopyRepository bookCopyRepository;
    private final BookCopyService bookCopyService;
    private final MemberService memberService;
    private final LibraryProperties libraryProperties;

    public LoanService(LoanRepository loanRepository,
                       BookCopyRepository bookCopyRepository,
                       BookCopyService bookCopyService,
                       MemberService memberService,
                       LibraryProperties libraryProperties) {
        this.loanRepository = loanRepository;
        this.bookCopyRepository = bookCopyRepository;
        this.bookCopyService = bookCopyService;
        this.memberService = memberService;
        this.libraryProperties = libraryProperties;
    }

    @Transactional(readOnly = true)
    public List<LoanResponse> searchLoans(LoanStatus status, Long memberId, Long copyId) {
        return loanRepository.searchLoans(status, memberId, copyId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public LoanResponse getLoanById(Long loanId) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new ResourceNotFoundException("Loan not found with id: " + loanId));
        return toResponse(loan);
    }

    @Transactional(readOnly = true)
    public List<LoanResponse> getOverdueLoans() {
        return loanRepository.findOverdueLoans(LocalDate.now())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<LoanResponse> getLoansByMember(Long memberId) {
        memberService.findMemberEntity(memberId);
        return loanRepository.findByMemberIdWithDetails(memberId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public LoanResponse issueLoan(IssueLoanRequest request) {
        Member member = memberService.findMemberEntity(request.getMemberId());
        if (member.getMemberStatus() != MemberStatus.ACTIVE) {
            throw new BusinessRuleException("Only an ACTIVE member may borrow a book");
        }

        BookCopy copy = bookCopyService.findCopyEntity(request.getCopyId());
        if (!copy.getBook().isActive()) {
            throw new BusinessRuleException("Cannot issue a copy of an inactive book");
        }
        if (copy.getCopyStatus() != CopyStatus.AVAILABLE) {
            throw new BusinessRuleException("Copy '" + copy.getAccessionNumber()
                    + "' is not available for issue (current status: " + copy.getCopyStatus() + ")");
        }
        if (loanRepository.existsByBookCopyCopyIdAndLoanStatusIn(copy.getCopyId(), OPEN_LOAN_STATUSES)) {
            throw new BusinessRuleException("Copy '" + copy.getAccessionNumber() + "' already has an active loan");
        }

        LocalDate issueDate = request.getIssueDate() != null ? request.getIssueDate() : LocalDate.now();
        int defaultDays = libraryProperties.getLoan().getDefaultDurationDays();
        LocalDate dueDate = request.getDueDate() != null ? request.getDueDate() : issueDate.plusDays(defaultDays);

        if (dueDate.isBefore(issueDate)) {
            throw new BusinessRuleException("Due date cannot be before issue date", HttpStatus.BAD_REQUEST);
        }

        Loan loan = new Loan();
        loan.setLoanNumber(generateLoanNumber(issueDate));
        loan.setBookCopy(copy);
        loan.setMember(member);
        loan.setIssueDate(issueDate);
        loan.setDueDate(dueDate);
        loan.setLoanStatus(dueDate.isBefore(LocalDate.now()) ? LoanStatus.OVERDUE : LoanStatus.ACTIVE);

        copy.setCopyStatus(CopyStatus.ISSUED);
        bookCopyRepository.save(copy);

        return toResponse(loanRepository.save(loan));
    }

    @Transactional
    public LoanResponse returnLoan(Long loanId, ReturnLoanRequest request) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new ResourceNotFoundException("Loan not found with id: " + loanId));

        if (loan.getLoanStatus() == LoanStatus.RETURNED) {
            throw new BusinessRuleException("Loan '" + loan.getLoanNumber() + "' has already been returned");
        }

        LocalDate returnDate = (request != null && request.getReturnDate() != null)
                ? request.getReturnDate()
                : LocalDate.now();

        if (returnDate.isBefore(loan.getIssueDate())) {
            throw new BusinessRuleException("Return date cannot be before issue date", HttpStatus.BAD_REQUEST);
        }

        loan.setReturnDate(returnDate);
        loan.setLoanStatus(LoanStatus.RETURNED);

        BookCopy copy = loan.getBookCopy();
        if (copy.getCopyStatus() == CopyStatus.ISSUED) {
            copy.setCopyStatus(CopyStatus.AVAILABLE);
        }
        if (request != null && request.getConditionNotes() != null && !request.getConditionNotes().isBlank()) {
            copy.setConditionNotes(request.getConditionNotes().trim());
        }
        bookCopyRepository.save(copy);

        return toResponse(loanRepository.save(loan));
    }

    private String generateLoanNumber(LocalDate issueDate) {
        String suffix = UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        return "LN-" + issueDate.getYear() + "-" + suffix;
    }

    private LoanResponse toResponse(Loan loan) {
        BookCopy copy = loan.getBookCopy();
        Book book = copy.getBook();
        Member member = loan.getMember();
        boolean overdue = loan.getReturnDate() == null
                && (loan.getLoanStatus() == LoanStatus.OVERDUE || loan.getDueDate().isBefore(LocalDate.now()));
        return new LoanResponse(
                loan.getLoanId(),
                loan.getLoanNumber(),
                copy.getCopyId(),
                copy.getAccessionNumber(),
                book.getBookId(),
                book.getTitle(),
                member.getMemberId(),
                member.getMembershipNumber(),
                member.getFullName(),
                loan.getIssueDate(),
                loan.getDueDate(),
                loan.getReturnDate(),
                loan.getLoanStatus(),
                overdue
        );
    }
}
