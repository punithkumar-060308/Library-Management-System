import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../core/services/dashboard.service';
import { LoanService } from '../../core/services/loan.service';
import { extractApiError } from '../../core/services/api-error.util';
import { DashboardSummary, Loan } from '../../core/models/library.models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, StatusBadgeComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Dashboard</h1>
        <p class="page-subtitle">Live catalog, inventory, membership, and lending metrics</p>
      </div>
      <button type="button" class="btn btn-secondary" (click)="loadData()">Refresh</button>
    </div>

    @if (error()) {
      <div class="alert alert-error">{{ error() }}</div>
    }

    @if (loading()) {
      <div class="state-box">Loading dashboard summary...</div>
    } @else if (summary()) {
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Active Book Titles</div>
          <div class="stat-value">{{ summary()!.totalTitles }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Total Physical Copies</div>
          <div class="stat-value">{{ summary()!.totalCopies }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Available Copies</div>
          <div class="stat-value text-success">{{ summary()!.availableCopies }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Active Loans</div>
          <div class="stat-value">{{ summary()!.activeLoans }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Overdue Loans</div>
          <div class="stat-value text-danger">{{ summary()!.overdueLoans }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Active Members</div>
          <div class="stat-value">{{ summary()!.activeMembers }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Active Reservations</div>
          <div class="stat-value">{{ summary()!.activeReservations }}</div>
        </div>
      </div>

      <div class="card" style="margin-top: 20px;">
        <div class="page-header" style="margin-bottom: 12px;">
          <h2 style="font-size: 16px; margin: 0;">Recent Loans</h2>
          <a routerLink="/loans/history" class="btn btn-secondary btn-sm">View All Loans</a>
        </div>

        @if (recentLoans().length === 0) {
          <div class="state-box">No loans recorded yet.</div>
        } @else {
          <div class="table-wrapper">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Loan #</th>
                  <th>Book</th>
                  <th>Accession #</th>
                  <th>Member</th>
                  <th>Due Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                @for (loan of recentLoans(); track loan.loanId) {
                  <tr>
                    <td>{{ loan.loanNumber }}</td>
                    <td>{{ loan.bookTitle }}</td>
                    <td>{{ loan.accessionNumber }}</td>
                    <td>{{ loan.memberName }}</td>
                    <td>{{ loan.dueDate }}</td>
                    <td>
                      <app-status-badge [status]="loan.overdue ? 'OVERDUE' : loan.loanStatus" />
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    }
  `,
  styles: [`
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 14px;
    }

    .stat-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      padding: 16px 18px;
      box-shadow: var(--shadow-sm);
    }

    .stat-label {
      font-size: 12px;
      color: var(--text-secondary);
      font-weight: 500;
    }

    .stat-value {
      font-size: 26px;
      font-weight: 700;
      margin-top: 6px;
      color: var(--text-primary);
    }

    .text-success { color: var(--success); }
    .text-danger { color: var(--danger); }
  `]
})
export class DashboardComponent implements OnInit {
  private readonly dashboardService = inject(DashboardService);
  private readonly loanService = inject(LoanService);

  summary = signal<DashboardSummary | null>(null);
  recentLoans = signal<Loan[]>([]);
  loading = signal(true);
  error = signal('');

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);
    this.error.set('');
    this.dashboardService.getSummary().subscribe({
      next: (data) => {
        this.summary.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractApiError(err, 'Failed to load dashboard summary.'));
        this.loading.set(false);
      }
    });

    this.loanService.getLoans().subscribe({
      next: (loans) => this.recentLoans.set(loans.slice(0, 6)),
      error: () => {}
    });
  }
}
