package com.library.repository;

import com.library.entity.Reservation;
import com.library.entity.ReservationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    boolean existsByBookBookId(Long bookId);

    boolean existsByBookBookIdAndMemberMemberIdAndReservationStatusAndExpiryDateGreaterThanEqual(
            Long bookId, Long memberId, ReservationStatus status, LocalDate today);

    long countByReservationStatusAndExpiryDateGreaterThanEqual(ReservationStatus status, LocalDate today);

    @Query("""
            SELECT r FROM Reservation r
            JOIN FETCH r.book b
            JOIN FETCH r.member m
            WHERE (:status IS NULL OR r.reservationStatus = :status)
              AND (:bookId IS NULL OR b.bookId = :bookId)
              AND (:memberId IS NULL OR m.memberId = :memberId)
            ORDER BY r.reservationDate DESC, r.reservationId DESC
            """)
    List<Reservation> searchReservations(@Param("status") ReservationStatus status,
                                         @Param("bookId") Long bookId,
                                         @Param("memberId") Long memberId);
}
