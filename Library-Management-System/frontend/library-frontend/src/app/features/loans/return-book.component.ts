import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LoanService } from '../../core/services/loan.service';
import { extractApiError } from '../../core/services/api-error.util';
import { Loan } from '../../core/models/library.models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';

@Component({
  selector: 'app-return-book',
  standalone: true,
  imports: [FormsModule, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Return Book</h1>
        <p class="page-subtitle">Process returns for currently active and overdue loans</p>
      </div>
      <button type="button" class="btn btn-secondary" (click)="loadOpenLoans()">Refresh</button>
    </div>

    @if (error()) {
      <div class="alert alert-error">{{ error() }}</div>
    }
    @if (success()) {
      <div class="alert alert-success">{{ success() }}</div>
    }

    <div class="toolbar">
      <label for="returnDate" style="font-size: 13px; font-weight: 500;">Return Date:</label>
      <input id="returnDate" type="date" class="form-control" style="max-width: 180px;" [(ngModel)]="returnDate" />
    </div>

    @if (loading()) {
      <div class="state-box">Loading active loans...</div>
    } @else if (openLoans().length === 0) {
      <div class="state-box">
        <strong>No open loans</strong>
        All issued books have been returned.
      </div>
    } @else {
      <div class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>Loan #</th>
              <th>Book Title</th>
              <th>Accession #</th>
              <th>Member</th>
              <th>Issue Date</th>
              <th>Due Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            @for (loan of openLoans(); track loan.loanId) {
              <tr>
                <td>{{ loan.loanNumber }}</td>
                <td>{{ loan.bookTitle }}</td>
                <td>{{ loan.accessionNumber }}</td>
                <td>{{ loan.memberName }} ({{ loan.membershipNumber }})</td>
                <td>{{ loan.issueDate }}</td>
                <td>{{ loan.dueDate }}</td>
                <td><app-status-badge [status]="loan.overdue ? 'OVERDUE' : loan.loanStatus" /></td>
                <td>
                  <button type="button" class="btn btn-primary btn-sm" (click)="loanToReturn.set(loan)">
                    Return Copy
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }

    <app-confirm-dialog
      [open]="!!loanToReturn()"
      title="Confirm Book Return"
      [message]="'Mark loan ' + (loanToReturn()?.loanNumber || '') + ' (' + (loanToReturn()?.bookTitle || '') + ') as returned?'"
      confirmLabel="Confirm Return"
      (confirmed)="executeReturn()"
      (cancelled)="loanToReturn.set(null)"
    />
  `
})
export class ReturnBookComponent implements OnInit {
  private readonly loanService = inject(LoanService);

  openLoans = signal<Loan[]>([]);
  loading = signal(true);
  error = signal('');
  success = signal('');
  loanToReturn = signal<Loan | null>(null);
  returnDate = new Date().toISOString().slice(0, 10);

  ngOnInit(): void {
    this.loadOpenLoans();
  }

  loadOpenLoans(): void {
    this.loading.set(true);
    this.error.set('');
    this.loanService.getLoans().subscribe({
      next: (loans) => {
        this.openLoans.set(loans.filter((l) => l.loanStatus !== 'RETURNED'));
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractApiError(err, 'Failed to load active loans.'));
        this.loading.set(false);
      }
    });
  }

  executeReturn(): void {
    const target = this.loanToReturn();
    if (!target) return;
    this.loanToReturn.set(null);
    this.error.set('');
    this.success.set('');

    this.loanService.returnLoan(target.loanId, { returnDate: this.returnDate }).subscribe({
      next: (returned) => {
        this.success.set(`Loan ${returned.loanNumber} returned. Copy ${returned.accessionNumber} is now available.`);
        this.loadOpenLoans();
      },
      error: (err) => this.error.set(extractApiError(err, 'Failed to return loan.'))
    });
  }
}
