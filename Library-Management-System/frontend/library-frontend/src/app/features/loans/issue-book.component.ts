import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BookCopyService } from '../../core/services/book-copy.service';
import { MemberService } from '../../core/services/member.service';
import { LoanService } from '../../core/services/loan.service';
import { extractApiError } from '../../core/services/api-error.util';
import { BookCopy, Loan, Member } from '../../core/models/library.models';

@Component({
  selector: 'app-issue-book',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Issue Book</h1>
        <p class="page-subtitle">Lend an available physical copy to an active library member</p>
      </div>
      <a routerLink="/loans/history" class="btn btn-secondary">Loan History</a>
    </div>

    @if (error()) {
      <div class="alert alert-error">{{ error() }}</div>
    }
    @if (issuedLoan()) {
      <div class="alert alert-success">
        Loan <strong>{{ issuedLoan()!.loanNumber }}</strong> issued to
        <strong>{{ issuedLoan()!.memberName }}</strong> (Due: {{ issuedLoan()!.dueDate }}).
      </div>
    }

    <div class="card">
      @if (loading()) {
        <div class="state-box">Loading available copies and active members...</div>
      } @else {
        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-grid">
            <div class="form-field">
              <label for="copyId">Available Book Copy *</label>
              <select id="copyId" class="form-control" formControlName="copyId">
                <option [ngValue]="null">Select an available copy...</option>
                @for (copy of availableCopies(); track copy.copyId) {
                  <option [ngValue]="copy.copyId">
                    {{ copy.accessionNumber }} — {{ copy.bookTitle }}
                  </option>
                }
              </select>
              @if (form.controls.copyId.touched && form.controls.copyId.invalid) {
                <span class="field-error">Please select a copy.</span>
              }
            </div>

            <div class="form-field">
              <label for="memberId">Active Member *</label>
              <select id="memberId" class="form-control" formControlName="memberId">
                <option [ngValue]="null">Select an active member...</option>
                @for (m of activeMembers(); track m.memberId) {
                  <option [ngValue]="m.memberId">
                    {{ m.membershipNumber }} — {{ m.fullName }}
                  </option>
                }
              </select>
              @if (form.controls.memberId.touched && form.controls.memberId.invalid) {
                <span class="field-error">Please select a member.</span>
              }
            </div>

            <div class="form-field">
              <label for="issueDate">Issue Date</label>
              <input id="issueDate" type="date" class="form-control" formControlName="issueDate" />
            </div>

            <div class="form-field">
              <label for="dueDate">Due Date (optional; defaults to +14 days)</label>
              <input id="dueDate" type="date" class="form-control" formControlName="dueDate" />
            </div>
          </div>

          <div style="margin-top: 20px;">
            <button type="submit" class="btn btn-primary" [disabled]="saving()">
              {{ saving() ? 'Issuing...' : 'Issue Book' }}
            </button>
          </div>
        </form>
      }
    </div>
  `
})
export class IssueBookComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly copyService = inject(BookCopyService);
  private readonly memberService = inject(MemberService);
  private readonly loanService = inject(LoanService);

  availableCopies = signal<BookCopy[]>([]);
  activeMembers = signal<Member[]>([]);
  issuedLoan = signal<Loan | null>(null);
  loading = signal(true);
  saving = signal(false);
  error = signal('');

  form = this.fb.group({
    copyId: [null as number | null, Validators.required],
    memberId: [null as number | null, Validators.required],
    issueDate: [new Date().toISOString().slice(0, 10)],
    dueDate: ['']
  });

  ngOnInit(): void {
    this.loadOptions();
  }

  loadOptions(): void {
    this.loading.set(true);
    this.copyService.getCopies(undefined, 'AVAILABLE').subscribe({
      next: (copies) => {
        this.availableCopies.set(copies);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractApiError(err, 'Failed to load available copies.'));
        this.loading.set(false);
      }
    });

    this.memberService.getMembers(undefined, 'ACTIVE').subscribe({
      next: (members) => this.activeMembers.set(members),
      error: () => {}
    });
  }

  submit(): void {
    if (this.form.invalid || !this.form.value.copyId || !this.form.value.memberId) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.error.set('');
    this.issuedLoan.set(null);

    this.loanService.issueLoan({
      copyId: this.form.value.copyId,
      memberId: this.form.value.memberId,
      issueDate: this.form.value.issueDate || undefined,
      dueDate: this.form.value.dueDate || undefined
    }).subscribe({
      next: (loan) => {
        this.saving.set(false);
        this.issuedLoan.set(loan);
        this.form.patchValue({ copyId: null, memberId: null, dueDate: '' });
        this.loadOptions();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(extractApiError(err, 'Failed to issue book.'));
      }
    });
  }
}
