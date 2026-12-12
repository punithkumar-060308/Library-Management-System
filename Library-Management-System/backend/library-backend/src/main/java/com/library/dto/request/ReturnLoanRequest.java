package com.library.dto.request;

import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public class ReturnLoanRequest {

    private LocalDate returnDate;

    @Size(max = 500, message = "Condition notes must not exceed 500 characters")
    private String conditionNotes;

    public LocalDate getReturnDate() {
        return returnDate;
    }

    public void setReturnDate(LocalDate returnDate) {
        this.returnDate = returnDate;
    }

    public String getConditionNotes() {
        return conditionNotes;
    }

    public void setConditionNotes(String conditionNotes) {
        this.conditionNotes = conditionNotes;
    }
}
