import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LoanService } from '../../core/services/loan.service';
import { extractApiError } from '../../core/services/api-error.util';
import { Loan, LoanStatus } from '../../core/models/library.models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-loan-history',
  standalone: true,
  imports: [FormsModule, StatusBadgeComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Loan History</h1>
        <p class="page-subtitle">Complete ledger of active, overdue, and returned loans</p>
      </div>
      <button type="button" class="btn btn-secondary" (click)="loadLoans()">Refresh</button>
    </div>

    @if (error()) {
      <div class="alert alert-error">{{ error() }}</div>
    }

    <div class="toolbar">
      <select class="form-control" style="max-width: 200px;" [(ngModel)]="statusFilter" (change)="loadLoans()">
        <option value="">All Statuses</option>
        <option value="ACTIVE">ACTIVE</option>
        <option value="OVERDUE">OVERDUE</option>
        <option value="RETURNED">RETURNED</option>
      </select>
    </div>

    @if (loading()) {
      <div class="state-box">Loading loan history...</div>
    } @else if (loans().length === 0) {
      <div class="state-box">No loans match the selected filter.</div>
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
              <th>Return Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            @for (loan of loans(); track loan.loanId) {
              <tr>
                <td>{{ loan.loanNumber }}</td>
                <td>{{ loan.bookTitle }}</td>
                <td>{{ loan.accessionNumber }}</td>
                <td>{{ loan.memberName }}</td>
                <td>{{ loan.issueDate }}</td>
                <td>{{ loan.dueDate }}</td>
                <td>{{ loan.returnDate || '—' }}</td>
                <td><app-status-badge [status]="loan.overdue ? 'OVERDUE' : loan.loanStatus" /></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `
})
export class LoanHistoryComponent implements OnInit {
  private readonly loanService = inject(LoanService);

  loans = signal<Loan[]>([]);
  loading = signal(true);
  error = signal('');
  statusFilter: LoanStatus | '' = '';

  ngOnInit(): void {
    this.loadLoans();
  }

  loadLoans(): void {
    this.loading.set(true);
    this.error.set('');
    this.loanService.getLoans(this.statusFilter).subscribe({
      next: (data) => {
        this.loans.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractApiError(err, 'Failed to load loan history.'));
        this.loading.set(false);
      }
    });
  }
}
