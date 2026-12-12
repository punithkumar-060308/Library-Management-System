import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LoanService } from '../../core/services/loan.service';
import { extractApiError } from '../../core/services/api-error.util';
import { Loan } from '../../core/models/library.models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-overdue-loans',
  standalone: true,
  imports: [RouterLink, StatusBadgeComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Overdue Loans</h1>
        <p class="page-subtitle">Unreturned loans past their due date</p>
      </div>
      <a routerLink="/loans/return" class="btn btn-primary">Process Returns</a>
    </div>

    @if (error()) {
      <div class="alert alert-error">{{ error() }}</div>
    }

    @if (loading()) {
      <div class="state-box">Loading overdue loans...</div>
    } @else if (loans().length === 0) {
      <div class="state-box">
        <strong>No overdue loans</strong>
        All active loans are within their due dates.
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
            </tr>
          </thead>
          <tbody>
            @for (loan of loans(); track loan.loanId) {
              <tr>
                <td>{{ loan.loanNumber }}</td>
                <td>{{ loan.bookTitle }}</td>
                <td>{{ loan.accessionNumber }}</td>
                <td>{{ loan.memberName }} ({{ loan.membershipNumber }})</td>
                <td>{{ loan.issueDate }}</td>
                <td><strong>{{ loan.dueDate }}</strong></td>
                <td><app-status-badge status="OVERDUE" /></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `
})
export class OverdueLoansComponent implements OnInit {
  private readonly loanService = inject(LoanService);

  loans = signal<Loan[]>([]);
  loading = signal(true);
  error = signal('');

  ngOnInit(): void {
    this.loanService.getOverdueLoans().subscribe({
      next: (data) => {
        this.loans.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractApiError(err, 'Failed to load overdue loans.'));
        this.loading.set(false);
      }
    });
  }
}
