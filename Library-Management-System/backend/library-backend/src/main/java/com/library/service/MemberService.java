package com.library.service;

import com.library.dto.request.MemberRequest;
import com.library.dto.response.MemberResponse;
import com.library.entity.Member;
import com.library.entity.MemberStatus;
import com.library.exception.BusinessRuleException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.MemberRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class MemberService {

    private final MemberRepository memberRepository;

    public MemberService(MemberRepository memberRepository) {
        this.memberRepository = memberRepository;
    }

    @Transactional(readOnly = true)
    public List<MemberResponse> searchMembers(String query, MemberStatus status) {
        String normalizedQuery = (query == null || query.isBlank()) ? null : query.trim();
        return memberRepository.searchMembers(normalizedQuery, status)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public MemberResponse getMemberById(Long memberId) {
        return toResponse(findMemberEntity(memberId));
    }

    @Transactional
    public MemberResponse createMember(MemberRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        if (memberRepository.existsByEmail(email)) {
            throw new BusinessRuleException("A member with email '" + email + "' already exists");
        }

        String membershipNumber = (request.getMembershipNumber() == null || request.getMembershipNumber().isBlank())
                ? generateMembershipNumber()
                : request.getMembershipNumber().trim();

        if (memberRepository.existsByMembershipNumber(membershipNumber)) {
            throw new BusinessRuleException("Membership number '" + membershipNumber + "' is already in use");
        }

        Member member = new Member();
        member.setMembershipNumber(membershipNumber);
        member.setFullName(request.getFullName().trim());
        member.setEmail(email);
        member.setPhone(trimToNull(request.getPhone()));
        member.setJoinDate(request.getJoinDate() != null ? request.getJoinDate() : LocalDate.now());
        member.setMemberStatus(request.getMemberStatus() != null ? request.getMemberStatus() : MemberStatus.ACTIVE);

        return toResponse(memberRepository.save(member));
    }

    @Transactional
    public MemberResponse updateMember(Long memberId, MemberRequest request) {
        Member member = findMemberEntity(memberId);
        String email = request.getEmail().trim().toLowerCase();
        if (memberRepository.existsByEmailAndMemberIdNot(email, memberId)) {
            throw new BusinessRuleException("Another member already uses email '" + email + "'");
        }

        if (request.getMembershipNumber() != null && !request.getMembershipNumber().isBlank()) {
            String newNumber = request.getMembershipNumber().trim();
            if (!newNumber.equals(member.getMembershipNumber())
                    && memberRepository.existsByMembershipNumber(newNumber)) {
                throw new BusinessRuleException("Membership number '" + newNumber + "' is already in use");
            }
            member.setMembershipNumber(newNumber);
        }

        member.setFullName(request.getFullName().trim());
        member.setEmail(email);
        member.setPhone(trimToNull(request.getPhone()));
        if (request.getJoinDate() != null) {
            member.setJoinDate(request.getJoinDate());
        }
        if (request.getMemberStatus() != null) {
            member.setMemberStatus(request.getMemberStatus());
        }

        return toResponse(memberRepository.save(member));
    }

    @Transactional
    public MemberResponse deactivateMember(Long memberId) {
        Member member = findMemberEntity(memberId);
        member.setMemberStatus(MemberStatus.INACTIVE);
        return toResponse(memberRepository.save(member));
    }

    public Member findMemberEntity(Long memberId) {
        return memberRepository.findById(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + memberId));
    }

    private String generateMembershipNumber() {
        String suffix = UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        return "MEM-" + LocalDate.now().getYear() + "-" + suffix;
    }

    private MemberResponse toResponse(Member member) {
        return new MemberResponse(
                member.getMemberId(),
                member.getMembershipNumber(),
                member.getFullName(),
                member.getEmail(),
                member.getPhone(),
                member.getJoinDate(),
                member.getMemberStatus()
        );
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
