package com.library.controller;

import com.library.dto.request.IssueLoanRequest;
import com.library.dto.request.ReturnLoanRequest;
import com.library.dto.response.LoanResponse;
import com.library.entity.LoanStatus;
import com.library.service.LoanService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/loans")
public class LoanController {

    private final LoanService loanService;

    public LoanController(LoanService loanService) {
        this.loanService = loanService;
    }

    @GetMapping
    public ResponseEntity<List<LoanResponse>> getLoans(
            @RequestParam(required = false) LoanStatus status,
            @RequestParam(required = false) Long memberId,
            @RequestParam(required = false) Long copyId) {
        return ResponseEntity.ok(loanService.searchLoans(status, memberId, copyId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<LoanResponse> getLoan(@PathVariable Long id) {
        return ResponseEntity.ok(loanService.getLoanById(id));
    }

    @GetMapping("/overdue")
    public ResponseEntity<List<LoanResponse>> getOverdueLoans() {
        return ResponseEntity.ok(loanService.getOverdueLoans());
    }

    @PostMapping("/issue")
    public ResponseEntity<LoanResponse> issueLoan(@Valid @RequestBody IssueLoanRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(loanService.issueLoan(request));
    }

    @PostMapping("/{loanId}/return")
    public ResponseEntity<LoanResponse> returnLoan(@PathVariable Long loanId,
                                                   @Valid @RequestBody(required = false) ReturnLoanRequest request) {
        return ResponseEntity.ok(loanService.returnLoan(loanId, request));
    }
}
