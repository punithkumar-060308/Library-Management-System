package com.library.dto.request;

import com.library.entity.CopyStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class BookCopyRequest {

    @NotNull(message = "Book ID is required")
    private Long bookId;

    @NotBlank(message = "Accession number is required")
    @Size(max = 50, message = "Accession number must not exceed 50 characters")
    private String accessionNumber;

    @Size(max = 100, message = "Shelf location must not exceed 100 characters")
    private String shelfLocation;

    private CopyStatus copyStatus;

    @Size(max = 500, message = "Condition notes must not exceed 500 characters")
    private String conditionNotes;

    public Long getBookId() {
        return bookId;
    }

    public void setBookId(Long bookId) {
        this.bookId = bookId;
    }

    public String getAccessionNumber() {
        return accessionNumber;
    }

    public void setAccessionNumber(String accessionNumber) {
        this.accessionNumber = accessionNumber;
    }

    public String getShelfLocation() {
        return shelfLocation;
    }

    public void setShelfLocation(String shelfLocation) {
        this.shelfLocation = shelfLocation;
    }

    public CopyStatus getCopyStatus() {
        return copyStatus;
    }

    public void setCopyStatus(CopyStatus copyStatus) {
        this.copyStatus = copyStatus;
    }

    public String getConditionNotes() {
        return conditionNotes;
    }

    public void setConditionNotes(String conditionNotes) {
        this.conditionNotes = conditionNotes;
    }
}
