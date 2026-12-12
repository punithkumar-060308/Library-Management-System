import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MemberService } from '../../core/services/member.service';
import { extractApiError } from '../../core/services/api-error.util';
import { Loan, Member } from '../../core/models/library.models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-member-profile',
  standalone: true,
  imports: [RouterLink, StatusBadgeComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ member()?.fullName || 'Member Profile' }}</h1>
        <p class="page-subtitle">Membership details and complete borrowing history</p>
      </div>
      <div style="display: flex; gap: 8px;">
        <a routerLink="/members" class="btn btn-secondary">Back to Members</a>
        @if (member()) {
          <a [routerLink]="['/members', member()!.memberId, 'edit']" class="btn btn-primary">Edit Member</a>
        }
      </div>
    </div>

    @if (error()) {
      <div class="alert alert-error">{{ error() }}</div>
    }

    @if (loading()) {
      <div class="state-box">Loading member profile...</div>
    } @else if (member()) {
      <div class="card" style="margin-bottom: 20px;">
        <div class="detail-grid">
          <div><strong>Membership #:</strong> {{ member()!.membershipNumber }}</div>
          <div><strong>Email:</strong> {{ member()!.email }}</div>
          <div><strong>Phone:</strong> {{ member()!.phone || '—' }}</div>
          <div><strong>Join Date:</strong> {{ member()!.joinDate }}</div>
          <div>
            <strong>Status:</strong>
            <app-status-badge [status]="member()!.memberStatus" />
          </div>
        </div>
      </div>

      <div class="card">
        <h2 style="font-size: 16px; margin-bottom: 12px;">Loan History</h2>
        @if (loans().length === 0) {
          <div class="state-box">No loans recorded for this member.</div>
        } @else {
          <div class="table-wrapper">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Loan #</th>
                  <th>Book Title</th>
                  <th>Accession #</th>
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
      </div>
    }
  `,
  styles: [`
    .detail-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 12px;
      font-size: 13px;
    }
  `]
})
export class MemberProfileComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly memberService = inject(MemberService);

  member = signal<Member | null>(null);
  loans = signal<Loan[]>([]);
  loading = signal(true);
  error = signal('');

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.error.set('Invalid member ID.');
      this.loading.set(false);
      return;
    }

    this.memberService.getMember(id).subscribe({
      next: (data) => {
        this.member.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractApiError(err, 'Failed to load member profile.'));
        this.loading.set(false);
      }
    });

    this.memberService.getMemberLoans(id).subscribe({
      next: (data) => this.loans.set(data),
      error: () => {}
    });
  }
}
