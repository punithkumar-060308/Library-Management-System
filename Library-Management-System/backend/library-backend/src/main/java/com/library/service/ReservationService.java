package com.library.service;

import com.library.config.LibraryProperties;
import com.library.dto.request.ReservationRequest;
import com.library.dto.response.ReservationResponse;
import com.library.entity.*;
import com.library.exception.BusinessRuleException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.BookCopyRepository;
import com.library.repository.ReservationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final BookCopyRepository bookCopyRepository;
    private final BookService bookService;
    private final MemberService memberService;
    private final LibraryProperties libraryProperties;

    public ReservationService(ReservationRepository reservationRepository,
                              BookCopyRepository bookCopyRepository,
                              BookService bookService,
                              MemberService memberService,
                              LibraryProperties libraryProperties) {
        this.reservationRepository = reservationRepository;
        this.bookCopyRepository = bookCopyRepository;
        this.bookService = bookService;
        this.memberService = memberService;
        this.libraryProperties = libraryProperties;
    }

    @Transactional(readOnly = true)
    public List<ReservationResponse> searchReservations(ReservationStatus status, Long bookId, Long memberId) {
        return reservationRepository.searchReservations(status, bookId, memberId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ReservationResponse getReservationById(Long reservationId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation not found with id: " + reservationId));
        return toResponse(reservation);
    }

    @Transactional
    public ReservationResponse createReservation(ReservationRequest request) {
        Book book = bookService.findBookEntity(request.getBookId());
        if (!book.isActive()) {
            throw new BusinessRuleException("Cannot reserve an inactive book");
        }

        Member member = memberService.findMemberEntity(request.getMemberId());
        if (member.getMemberStatus() != MemberStatus.ACTIVE) {
            throw new BusinessRuleException("Only an ACTIVE member may place a reservation");
        }

        long availableCopies = bookCopyRepository.countByBookBookIdAndCopyStatus(book.getBookId(), CopyStatus.AVAILABLE);
        if (availableCopies > 0) {
            throw new BusinessRuleException(
                    "Reservations are only permitted when no copy of the book is currently available");
        }

        LocalDate today = LocalDate.now();
        boolean hasActiveReservation = reservationRepository
                .existsByBookBookIdAndMemberMemberIdAndReservationStatusAndExpiryDateGreaterThanEqual(
                        book.getBookId(), member.getMemberId(), ReservationStatus.ACTIVE, today);
        if (hasActiveReservation) {
            throw new BusinessRuleException("Member already has an active reservation for this book");
        }

        LocalDate reservationDate = request.getReservationDate() != null ? request.getReservationDate() : today;
        int expiryDays = libraryProperties.getReservation().getDefaultExpiryDays();
        LocalDate expiryDate = request.getExpiryDate() != null
                ? request.getExpiryDate()
                : reservationDate.plusDays(expiryDays);

        if (expiryDate.isBefore(reservationDate)) {
            throw new BusinessRuleException("Expiry date cannot be before reservation date", HttpStatus.BAD_REQUEST);
        }

        Reservation reservation = new Reservation();
        reservation.setBook(book);
        reservation.setMember(member);
        reservation.setReservationDate(reservationDate);
        reservation.setExpiryDate(expiryDate);
        reservation.setReservationStatus(ReservationStatus.ACTIVE);

        return toResponse(reservationRepository.save(reservation));
    }

    @Transactional
    public ReservationResponse cancelReservation(Long reservationId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation not found with id: " + reservationId));

        if (reservation.getReservationStatus() != ReservationStatus.ACTIVE) {
            throw new BusinessRuleException(
                    "Only an ACTIVE reservation can be cancelled (current status: "
                            + reservation.getReservationStatus() + ")");
        }

        reservation.setReservationStatus(ReservationStatus.CANCELLED);
        return toResponse(reservationRepository.save(reservation));
    }

    private ReservationResponse toResponse(Reservation reservation) {
        Book book = reservation.getBook();
        Member member = reservation.getMember();
        return new ReservationResponse(
                reservation.getReservationId(),
                book.getBookId(),
                book.getTitle(),
                book.getIsbn(),
                member.getMemberId(),
                member.getMembershipNumber(),
                member.getFullName(),
                reservation.getReservationDate(),
                reservation.getExpiryDate(),
                reservation.getReservationStatus()
        );
    }
}
