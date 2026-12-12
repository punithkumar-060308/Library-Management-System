import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MemberService } from '../../core/services/member.service';
import { extractApiError } from '../../core/services/api-error.util';
import { MemberStatus } from '../../core/models/library.models';

@Component({
  selector: 'app-member-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ isEdit() ? 'Edit Member' : 'Register Member' }}</h1>
        <p class="page-subtitle">Enter library member contact and status details</p>
      </div>
      <a routerLink="/members" class="btn btn-secondary">Back to Members</a>
    </div>

    @if (error()) {
      <div class="alert alert-error">{{ error() }}</div>
    }

    <div class="card">
      <form [formGroup]="form" (ngSubmit)="submit()">
        <div class="form-grid">
          <div class="form-field">
            <label for="membershipNumber">Membership Number (auto-generated if blank)</label>
            <input id="membershipNumber" class="form-control" formControlName="membershipNumber" placeholder="e.g. MEM-2026-005" />
          </div>

          <div class="form-field">
            <label for="fullName">Full Name *</label>
            <input id="fullName" class="form-control" formControlName="fullName" placeholder="Full name" />
            @if (form.controls.fullName.touched && form.controls.fullName.invalid) {
              <span class="field-error">Full name is required.</span>
            }
          </div>

          <div class="form-field">
            <label for="email">Email *</label>
            <input id="email" type="email" class="form-control" formControlName="email" placeholder="member@example.com" />
            @if (form.controls.email.touched && form.controls.email.invalid) {
              <span class="field-error">A valid email is required.</span>
            }
          </div>

          <div class="form-field">
            <label for="phone">Phone</label>
            <input id="phone" class="form-control" formControlName="phone" placeholder="+91-..." />
          </div>

          <div class="form-field">
            <label for="joinDate">Join Date</label>
            <input id="joinDate" type="date" class="form-control" formControlName="joinDate" />
          </div>

          <div class="form-field">
            <label for="memberStatus">Status</label>
            <select id="memberStatus" class="form-control" formControlName="memberStatus">
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
              <option value="SUSPENDED">SUSPENDED</option>
            </select>
          </div>
        </div>

        <div style="margin-top: 20px; display: flex; gap: 10px;">
          <button type="submit" class="btn btn-primary" [disabled]="saving()">
            {{ saving() ? 'Saving...' : (isEdit() ? 'Update Member' : 'Register Member') }}
          </button>
          <a routerLink="/members" class="btn btn-secondary">Cancel</a>
        </div>
      </form>
    </div>
  `
})
export class MemberFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly memberService = inject(MemberService);

  memberId = signal<number | null>(null);
  isEdit = signal(false);
  saving = signal(false);
  error = signal('');

  form = this.fb.nonNullable.group({
    membershipNumber: [''],
    fullName: ['', [Validators.required, Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    phone: [''],
    joinDate: [new Date().toISOString().slice(0, 10)],
    memberStatus: ['ACTIVE' as MemberStatus]
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      this.memberId.set(id);
      this.isEdit.set(true);
      this.memberService.getMember(id).subscribe({
        next: (m) => this.form.patchValue({
          membershipNumber: m.membershipNumber,
          fullName: m.fullName,
          email: m.email,
          phone: m.phone ?? '',
          joinDate: m.joinDate,
          memberStatus: m.memberStatus
        }),
        error: (err) => this.error.set(extractApiError(err, 'Failed to load member.'))
      });
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.error.set('');
    const raw = this.form.getRawValue();
    const payload = {
      ...raw,
      membershipNumber: raw.membershipNumber.trim() || undefined
    };

    const obs = this.isEdit() && this.memberId()
      ? this.memberService.updateMember(this.memberId()!, payload)
      : this.memberService.createMember(payload);

    obs.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.router.navigate(['/members', saved.memberId]);
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(extractApiError(err, 'Failed to save member.'));
      }
    });
  }
}
