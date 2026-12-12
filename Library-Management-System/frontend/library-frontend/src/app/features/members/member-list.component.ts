import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MemberService } from '../../core/services/member.service';
import { extractApiError } from '../../core/services/api-error.util';
import { Member, MemberStatus } from '../../core/models/library.models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';

@Component({
  selector: 'app-member-list',
  standalone: true,
  imports: [FormsModule, RouterLink, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Members</h1>
        <p class="page-subtitle">Manage library memberships and view borrowing history</p>
      </div>
      <a routerLink="/members/new" class="btn btn-primary">+ Register Member</a>
    </div>

    @if (error()) {
      <div class="alert alert-error">{{ error() }}</div>
    }
    @if (success()) {
      <div class="alert alert-success">{{ success() }}</div>
    }

    <div class="toolbar">
      <input
        type="search"
        class="form-control search-input"
        placeholder="Search by name, email, or membership #..."
        [(ngModel)]="query"
        (keyup.enter)="loadMembers()"
      />
      <select class="form-control" style="max-width: 180px;" [(ngModel)]="statusFilter" (change)="loadMembers()">
        <option value="">All Statuses</option>
        <option value="ACTIVE">ACTIVE</option>
        <option value="INACTIVE">INACTIVE</option>
        <option value="SUSPENDED">SUSPENDED</option>
      </select>
      <button type="button" class="btn btn-secondary" (click)="loadMembers()">Search</button>
    </div>

    @if (loading()) {
      <div class="state-box">Loading members...</div>
    } @else if (members().length === 0) {
      <div class="state-box">
        <strong>No members found</strong>
        Register a new member or adjust your search criteria.
      </div>
    } @else {
      <div class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>Membership #</th>
              <th>Full Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Join Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (member of members(); track member.memberId) {
              <tr>
                <td>{{ member.membershipNumber }}</td>
                <td><a [routerLink]="['/members', member.memberId]">{{ member.fullName }}</a></td>
                <td>{{ member.email }}</td>
                <td>{{ member.phone || '—' }}</td>
                <td>{{ member.joinDate }}</td>
                <td><app-status-badge [status]="member.memberStatus" /></td>
                <td class="actions-cell">
                  <a [routerLink]="['/members', member.memberId]" class="btn btn-secondary btn-sm">Profile</a>
                  <a [routerLink]="['/members', member.memberId, 'edit']" class="btn btn-secondary btn-sm">Edit</a>
                  @if (member.memberStatus === 'ACTIVE') {
                    <button
                      type="button"
                      class="btn btn-danger btn-sm"
                      (click)="memberToDeactivate.set(member)"
                    >
                      Deactivate
                    </button>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }

    <app-confirm-dialog
      [open]="!!memberToDeactivate()"
      title="Deactivate Member"
      [message]="'Deactivate ' + (memberToDeactivate()?.fullName || '') + '? Inactive members cannot borrow books.'"
      confirmLabel="Deactivate"
      (confirmed)="executeDeactivate()"
      (cancelled)="memberToDeactivate.set(null)"
    />
  `
})
export class MemberListComponent implements OnInit {
  private readonly memberService = inject(MemberService);

  members = signal<Member[]>([]);
  loading = signal(true);
  error = signal('');
  success = signal('');
  memberToDeactivate = signal<Member | null>(null);

  query = '';
  statusFilter: MemberStatus | '' = '';

  ngOnInit(): void {
    this.loadMembers();
  }

  loadMembers(): void {
    this.loading.set(true);
    this.error.set('');
    this.memberService.getMembers(this.query, this.statusFilter).subscribe({
      next: (data) => {
        this.members.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractApiError(err, 'Failed to load members.'));
        this.loading.set(false);
      }
    });
  }

  executeDeactivate(): void {
    const target = this.memberToDeactivate();
    if (!target) return;
    this.memberToDeactivate.set(null);
    this.memberService.deactivateMember(target.memberId).subscribe({
      next: () => {
        this.success.set(`Member ${target.fullName} deactivated.`);
        this.loadMembers();
      },
      error: (err) => this.error.set(extractApiError(err, 'Failed to deactivate member.'))
    });
  }
}
