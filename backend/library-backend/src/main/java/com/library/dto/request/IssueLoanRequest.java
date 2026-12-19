package com.library.dto.request;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public class IssueLoanRequest {

    @NotNull(message = "Copy ID is required")
    private Long copyId;

    @NotNull(message = "Member ID is required")
    private Long memberId;

    private LocalDate issueDate;

    private LocalDate dueDate;

    public Long getCopyId() {
        return copyId;
    }

    public void setCopyId(Long copyId) {
        this.copyId = copyId;
    }

    public Long getMemberId() {
        return memberId;
    }

    public void setMemberId(Long memberId) {
        this.memberId = memberId;
    }

    public LocalDate getIssueDate() {
        return issueDate;
    }

    public void setIssueDate(LocalDate issueDate) {
        this.issueDate = issueDate;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public void setDueDate(LocalDate dueDate) {
        this.dueDate = dueDate;
    }
}
