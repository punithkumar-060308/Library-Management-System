package com.library.dto.response;

import com.library.entity.MemberStatus;

import java.time.LocalDate;

public record MemberResponse(
        Long memberId,
        String membershipNumber,
        String fullName,
        String email,
        String phone,
        LocalDate joinDate,
        MemberStatus memberStatus
) {
}
