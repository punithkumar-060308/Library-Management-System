package com.library.dto.response;

public record DashboardSummaryResponse(
        long totalTitles,
        long totalCopies,
        long availableCopies,
        long activeLoans,
        long overdueLoans,
        long activeMembers,
        long activeReservations
) {
}
