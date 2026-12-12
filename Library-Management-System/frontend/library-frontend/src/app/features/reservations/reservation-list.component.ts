import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ReservationService } from '../../core/services/reservation.service';
import { BookService } from '../../core/services/book.service';
import { MemberService } from '../../core/services/member.service';
import { extractApiError } from '../../core/services/api-error.util';
import { Book, Member, Reservation, ReservationStatus } from '../../core/models/library.models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';

@Component({
  selector: 'app-reservation-list',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Reservations</h1>
        <p class="page-subtitle">Reserve books when all copies are currently unavailable</p>
      </div>
      <button type="button" class="btn btn-primary" (click)="showForm.set(!showForm())">
        {{ showForm() ? 'Close Form' : '+ New Reservation' }}
      </button>
    </div>

    @if (error()) {
      <div class="alert alert-error">{{ error() }}</div>
    }
    @if (success()) {
      <div class="alert alert-success">{{ success() }}</div>
    }

    @if (showForm()) {
      <div class="card" style="margin-bottom: 20px;">
        <h2 style="font-size: 15px; margin-bottom: 14px;">Place Book Reservation</h2>
        <form [formGroup]="form" (ngSubmit)="createReservation()">
          <div class="form-grid">
            <div class="form-field">
              <label for="bookId">Book *</label>
              <select id="bookId" class="form-control" formControlName="bookId">
                <option [ngValue]="null">Select a book...</option>
                @for (b of books(); track b.bookId) {
                  <option [ngValue]="b.bookId">
                    {{ b.title }} ({{ b.availableCopies }} available)
                  </option>
                }
              </select>
            </div>
            <div class="form-field">
              <label for="memberId">Active Member *</label>
              <select id="memberId" class="form-control" formControlName="memberId">
                <option [ngValue]="null">Select an active member...</option>
                @for (m of members(); track m.memberId) {
                  <option [ngValue]="m.memberId">{{ m.membershipNumber }} — {{ m.fullName }}</option>
                }
              </select>
            </div>
          </div>
          <div style="margin-top: 14px;">
            <button type="submit" class="btn btn-primary" [disabled]="saving()">
              {{ saving() ? 'Submitting...' : 'Create Reservation' }}
            </button>
          </div>
        </form>
      </div>
    }

    <div class="toolbar">
      <select class="form-control" style="max-width: 200px;" [(ngModel)]="statusFilter" (change)="loadReservations()">
        <option value="">All Statuses</option>
        <option value="ACTIVE">ACTIVE</option>
        <option value="FULFILLED">FULFILLED</option>
        <option value="CANCELLED">CANCELLED</option>
        <option value="EXPIRED">EXPIRED</option>
      </select>
    </div>

    @if (loading()) {
      <div class="state-box">Loading reservations...</div>
    } @else if (reservations().length === 0) {
      <div class="state-box">No reservations found.</div>
    } @else {
      <div class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Book</th>
              <th>Member</th>
              <th>Reserved On</th>
              <th>Expires On</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            @for (res of reservations(); track res.reservationId) {
              <tr>
                <td>#{{ res.reservationId }}</td>
                <td>{{ res.bookTitle }}</td>
                <td>{{ res.memberName }} ({{ res.membershipNumber }})</td>
                <td>{{ res.reservationDate }}</td>
                <td>{{ res.expiryDate }}</td>
                <td><app-status-badge [status]="res.reservationStatus" /></td>
                <td>
                  @if (res.reservationStatus === 'ACTIVE') {
                    <button
                      type="button"
                      class="btn btn-danger btn-sm"
                      (click)="reservationToCancel.set(res)"
                    >
                      Cancel
                    </button>
                  } @else {
                    <span style="font-size: 12px; color: var(--text-muted);">—</span>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }

    <app-confirm-dialog
      [open]="!!reservationToCancel()"
      title="Cancel Reservation"
      [message]="'Cancel reservation #' + (reservationToCancel()?.reservationId || '') + ' for ' + (reservationToCancel()?.bookTitle || '') + '?'"
      confirmLabel="Cancel Reservation"
      (confirmed)="executeCancel()"
      (cancelled)="reservationToCancel.set(null)"
    />
  `
})
export class ReservationListComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly reservationService = inject(ReservationService);
  private readonly bookService = inject(BookService);
  private readonly memberService = inject(MemberService);

  reservations = signal<Reservation[]>([]);
  books = signal<Book[]>([]);
  members = signal<Member[]>([]);
  loading = signal(true);
  saving = signal(false);
  showForm = signal(false);
  error = signal('');
  success = signal('');
  reservationToCancel = signal<Reservation | null>(null);
  statusFilter: ReservationStatus | '' = '';

  form = this.fb.group({
    bookId: [null as number | null, Validators.required],
    memberId: [null as number | null, Validators.required]
  });

  ngOnInit(): void {
    this.loadReservations();
    this.bookService.getBooks(undefined, undefined, true).subscribe({
      next: (data) => this.books.set(data),
      error: () => {}
    });
    this.memberService.getMembers(undefined, 'ACTIVE').subscribe({
      next: (data) => this.members.set(data),
      error: () => {}
    });
  }

  loadReservations(): void {
    this.loading.set(true);
    this.error.set('');
    this.reservationService.getReservations(this.statusFilter).subscribe({
      next: (data) => {
        this.reservations.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractApiError(err, 'Failed to load reservations.'));
        this.loading.set(false);
      }
    });
  }

  createReservation(): void {
    if (this.form.invalid || !this.form.value.bookId || !this.form.value.memberId) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.error.set('');
    this.success.set('');

    this.reservationService.createReservation({
      bookId: this.form.value.bookId,
      memberId: this.form.value.memberId
    }).subscribe({
      next: () => {
        this.saving.set(false);
        this.success.set('Reservation placed successfully.');
        this.form.reset();
        this.showForm.set(false);
        this.loadReservations();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(extractApiError(err, 'Failed to create reservation.'));
      }
    });
  }

  executeCancel(): void {
    const target = this.reservationToCancel();
    if (!target) return;
    this.reservationToCancel.set(null);
    this.error.set('');
    this.success.set('');

    this.reservationService.cancelReservation(target.reservationId).subscribe({
      next: () => {
        this.success.set(`Reservation #${target.reservationId} cancelled.`);
        this.loadReservations();
      },
      error: (err) => this.error.set(extractApiError(err, 'Failed to cancel reservation.'))
    });
  }
}
