package com.library.dto.response;

import com.library.entity.CopyStatus;

public record BookCopyResponse(
        Long copyId,
        Long bookId,
        String bookTitle,
        String bookIsbn,
        String accessionNumber,
        String shelfLocation,
        CopyStatus copyStatus,
        String conditionNotes
) {
}
