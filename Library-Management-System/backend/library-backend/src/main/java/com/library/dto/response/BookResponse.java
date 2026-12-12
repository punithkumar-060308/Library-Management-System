package com.library.dto.response;

public record BookResponse(
        Long bookId,
        String isbn,
        String title,
        String author,
        String publisher,
        String category,
        Integer publicationYear,
        boolean active,
        long totalCopies,
        long availableCopies
) {
}
