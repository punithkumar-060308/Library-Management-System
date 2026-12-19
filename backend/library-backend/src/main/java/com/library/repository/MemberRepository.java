package com.library.repository;

import com.library.entity.Member;
import com.library.entity.MemberStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface MemberRepository extends JpaRepository<Member, Long> {

    Optional<Member> findByMembershipNumber(String membershipNumber);

    boolean existsByMembershipNumber(String membershipNumber);

    boolean existsByEmail(String email);

    boolean existsByEmailAndMemberIdNot(String email, Long memberId);

    long countByMemberStatus(MemberStatus status);

    @Query("""
            SELECT m FROM Member m
            WHERE (:status IS NULL OR m.memberStatus = :status)
              AND (:query IS NULL OR :query = ''
                   OR LOWER(m.fullName) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(m.email) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(m.membershipNumber) LIKE LOWER(CONCAT('%', :query, '%')))
            ORDER BY m.fullName ASC
            """)
    List<Member> searchMembers(@Param("query") String query,
                               @Param("status") MemberStatus status);
}
