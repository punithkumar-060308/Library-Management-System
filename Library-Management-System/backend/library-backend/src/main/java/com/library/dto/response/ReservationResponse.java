package com.library.dto.response;

import com.library.entity.ReservationStatus;

import java.time.LocalDate;

public record ReservationResponse(
        Long reservationId,
        Long bookId,
        String bookTitle,
        String bookIsbn,
        Long memberId,
        String membershipNumber,
        String memberName,
        LocalDate reservationDate,
        LocalDate expiryDate,
        ReservationStatus reservationStatus
) {
}
