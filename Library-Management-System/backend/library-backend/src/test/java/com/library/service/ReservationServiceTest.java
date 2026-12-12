package com.library.service;

import com.library.config.LibraryProperties;
import com.library.dto.request.ReservationRequest;
import com.library.dto.response.ReservationResponse;
import com.library.entity.*;
import com.library.exception.BusinessRuleException;
import com.library.repository.BookCopyRepository;
import com.library.repository.ReservationRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ReservationServiceTest {

    @Mock
    private ReservationRepository reservationRepository;
    @Mock
    private BookCopyRepository bookCopyRepository;
    @Mock
    private BookService bookService;
    @Mock
    private MemberService memberService;

    private ReservationService reservationService;
    private Book book;
    private Member activeMember;

    @BeforeEach
    void setUp() {
        LibraryProperties properties = new LibraryProperties();
        properties.getReservation().setDefaultExpiryDays(7);
        reservationService = new ReservationService(
                reservationRepository, bookCopyRepository, bookService, memberService, properties);

        book = new Book();
        book.setBookId(1L);
        book.setTitle("Designing Data-Intensive Applications");
        book.setIsbn("978-1491950357");
        book.setActive(true);

        activeMember = new Member();
        activeMember.setMemberId(10L);
        activeMember.setMembershipNumber("MEM-2026-001");
        activeMember.setFullName("Aarav Sharma");
        activeMember.setMemberStatus(MemberStatus.ACTIVE);
    }

    @Test
    void createReservation_succeedsWhenNoCopyAvailable() {
        when(bookService.findBookEntity(1L)).thenReturn(book);
        when(memberService.findMemberEntity(10L)).thenReturn(activeMember);
        when(bookCopyRepository.countByBookBookIdAndCopyStatus(1L, CopyStatus.AVAILABLE)).thenReturn(0L);
        when(reservationRepository.existsByBookBookIdAndMemberMemberIdAndReservationStatusAndExpiryDateGreaterThanEqual(
                eq(1L), eq(10L), eq(ReservationStatus.ACTIVE), any(LocalDate.class))).thenReturn(false);
        when(reservationRepository.save(any(Reservation.class))).thenAnswer(inv -> {
            Reservation r = inv.getArgument(0);
            r.setReservationId(50L);
            return r;
        });

        ReservationRequest request = new ReservationRequest();
        request.setBookId(1L);
        request.setMemberId(10L);

        ReservationResponse response = reservationService.createReservation(request);

        assertEquals(ReservationStatus.ACTIVE, response.reservationStatus());
        assertEquals(LocalDate.now().plusDays(7), response.expiryDate());
    }

    @Test
    void createReservation_rejectsWhenCopyIsAvailable() {
        when(bookService.findBookEntity(1L)).thenReturn(book);
        when(memberService.findMemberEntity(10L)).thenReturn(activeMember);
        when(bookCopyRepository.countByBookBookIdAndCopyStatus(1L, CopyStatus.AVAILABLE)).thenReturn(1L);

        ReservationRequest request = new ReservationRequest();
        request.setBookId(1L);
        request.setMemberId(10L);

        assertThrows(BusinessRuleException.class, () -> reservationService.createReservation(request));
        verify(reservationRepository, never()).save(any());
    }

    @Test
    void createReservation_rejectsDuplicateActiveReservation() {
        when(bookService.findBookEntity(1L)).thenReturn(book);
        when(memberService.findMemberEntity(10L)).thenReturn(activeMember);
        when(bookCopyRepository.countByBookBookIdAndCopyStatus(1L, CopyStatus.AVAILABLE)).thenReturn(0L);
        when(reservationRepository.existsByBookBookIdAndMemberMemberIdAndReservationStatusAndExpiryDateGreaterThanEqual(
                eq(1L), eq(10L), eq(ReservationStatus.ACTIVE), any(LocalDate.class))).thenReturn(true);

        ReservationRequest request = new ReservationRequest();
        request.setBookId(1L);
        request.setMemberId(10L);

        assertThrows(BusinessRuleException.class, () -> reservationService.createReservation(request));
    }

    @Test
    void cancelReservation_updatesActiveToCancelled() {
        Reservation reservation = new Reservation();
        reservation.setReservationId(50L);
        reservation.setBook(book);
        reservation.setMember(activeMember);
        reservation.setReservationDate(LocalDate.now());
        reservation.setExpiryDate(LocalDate.now().plusDays(7));
        reservation.setReservationStatus(ReservationStatus.ACTIVE);

        when(reservationRepository.findById(50L)).thenReturn(Optional.of(reservation));
        when(reservationRepository.save(any(Reservation.class))).thenAnswer(inv -> inv.getArgument(0));

        ReservationResponse response = reservationService.cancelReservation(50L);

        assertEquals(ReservationStatus.CANCELLED, response.reservationStatus());
    }
}
