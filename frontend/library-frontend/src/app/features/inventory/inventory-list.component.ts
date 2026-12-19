import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { BookCopyService } from '../../core/services/book-copy.service';
import { BookService } from '../../core/services/book.service';
import { extractApiError } from '../../core/services/api-error.util';
import { Book, BookCopy, CopyStatus } from '../../core/models/library.models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-inventory-list',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, StatusBadgeComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Book-Copy Inventory</h1>
        <p class="page-subtitle">Manage physical copies, accession numbers, shelf locations, and status</p>
      </div>
      <button type="button" class="btn btn-primary" (click)="showAddForm.set(!showAddForm())">
        {{ showAddForm() ? 'Close Form' : '+ Add Physical Copy' }}
      </button>
    </div>

    @if (error()) {
      <div class="alert alert-error">{{ error() }}</div>
    }
    @if (success()) {
      <div class="alert alert-success">{{ success() }}</div>
    }

    @if (showAddForm()) {
      <div class="card" style="margin-bottom: 20px;">
        <h2 style="font-size: 15px; margin-bottom: 14px;">Register Physical Copy</h2>
        <form [formGroup]="form" (ngSubmit)="createCopy()">
          <div class="form-grid">
            <div class="form-field">
              <label for="bookId">Book Title *</label>
              <select id="bookId" class="form-control" formControlName="bookId">
                <option [ngValue]="null">Select a book...</option>
                @for (b of books(); track b.bookId) {
                  <option [ngValue]="b.bookId">{{ b.title }} ({{ b.isbn }})</option>
                }
              </select>
            </div>
            <div class="form-field">
              <label for="accessionNumber">Accession Number *</label>
              <input id="accessionNumber" class="form-control" formControlName="accessionNumber" placeholder="e.g. ACC-1003" />
            </div>
            <div class="form-field">
              <label for="shelfLocation">Shelf Location</label>
              <input id="shelfLocation" class="form-control" formControlName="shelfLocation" placeholder="e.g. A1-S3" />
            </div>
            <div class="form-field">
              <label for="conditionNotes">Condition Notes</label>
              <input id="conditionNotes" class="form-control" formControlName="conditionNotes" placeholder="e.g. New hardcover" />
            </div>
          </div>
          <div style="margin-top: 14px;">
            <button type="submit" class="btn btn-primary" [disabled]="saving()">
              {{ saving() ? 'Saving...' : 'Add Copy' }}
            </button>
          </div>
        </form>
      </div>
    }

    <div class="toolbar">
      <input
        type="search"
        class="form-control search-input"
        placeholder="Search by accession #, title, or shelf..."
        [(ngModel)]="query"
        (keyup.enter)="loadCopies()"
      />
      <select class="form-control" style="max-width: 180px;" [(ngModel)]="statusFilter" (change)="loadCopies()">
        <option value="">All Statuses</option>
        <option value="AVAILABLE">AVAILABLE</option>
        <option value="ISSUED">ISSUED</option>
        <option value="MAINTENANCE">MAINTENANCE</option>
        <option value="LOST">LOST</option>
        <option value="RETIRED">RETIRED</option>
      </select>
      <button type="button" class="btn btn-secondary" (click)="loadCopies()">Filter</button>
    </div>

    @if (loading()) {
      <div class="state-box">Loading inventory...</div>
    } @else if (copies().length === 0) {
      <div class="state-box">
        <strong>No physical copies found</strong>
        Add a physical copy for an active book to begin lending.
      </div>
    } @else {
      <div class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>Accession #</th>
              <th>Book Title</th>
              <th>ISBN</th>
              <th>Shelf</th>
              <th>Status</th>
              <th>Condition</th>
              <th>Update Status</th>
            </tr>
          </thead>
          <tbody>
            @for (copy of copies(); track copy.copyId) {
              <tr>
                <td><strong>{{ copy.accessionNumber }}</strong></td>
                <td>{{ copy.bookTitle }}</td>
                <td>{{ copy.bookIsbn }}</td>
                <td>{{ copy.shelfLocation || '—' }}</td>
                <td><app-status-badge [status]="copy.copyStatus" /></td>
                <td>{{ copy.conditionNotes || '—' }}</td>
                <td>
                  @if (copy.copyStatus !== 'ISSUED') {
                    <select
                      class="form-control"
                      style="padding: 4px 8px; font-size: 12px; width: auto;"
                      [ngModel]="copy.copyStatus"
                      (ngModelChange)="changeStatus(copy, $event)"
                    >
                      <option value="AVAILABLE">AVAILABLE</option>
                      <option value="MAINTENANCE">MAINTENANCE</option>
                      <option value="LOST">LOST</option>
                      <option value="RETIRED">RETIRED</option>
                    </select>
                  } @else {
                    <span style="font-size: 12px; color: var(--text-muted);">Currently issued</span>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `
})
export class InventoryListComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly copyService = inject(BookCopyService);
  private readonly bookService = inject(BookService);

  copies = signal<BookCopy[]>([]);
  books = signal<Book[]>([]);
  loading = signal(true);
  saving = signal(false);
  showAddForm = signal(false);
  error = signal('');
  success = signal('');

  query = '';
  statusFilter: CopyStatus | '' = '';

  form = this.fb.group({
    bookId: [null as number | null, Validators.required],
    accessionNumber: ['', [Validators.required, Validators.maxLength(50)]],
    shelfLocation: [''],
    conditionNotes: ['']
  });

  ngOnInit(): void {
    this.loadCopies();
    this.bookService.getBooks(undefined, undefined, true).subscribe({
      next: (data) => this.books.set(data),
      error: () => {}
    });
  }

  loadCopies(): void {
    this.loading.set(true);
    this.error.set('');
    this.copyService.getCopies(undefined, this.statusFilter, this.query).subscribe({
      next: (data) => {
        this.copies.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractApiError(err, 'Failed to load inventory.'));
        this.loading.set(false);
      }
    });
  }

  createCopy(): void {
    if (this.form.invalid || !this.form.value.bookId) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.error.set('');
    this.success.set('');

    this.copyService.createCopy({
      bookId: this.form.value.bookId,
      accessionNumber: this.form.value.accessionNumber!.trim(),
      shelfLocation: this.form.value.shelfLocation || undefined,
      conditionNotes: this.form.value.conditionNotes || undefined
    }).subscribe({
      next: (created) => {
        this.saving.set(false);
        this.success.set(`Copy ${created.accessionNumber} added.`);
        this.form.reset();
        this.showAddForm.set(false);
        this.loadCopies();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(extractApiError(err, 'Failed to add copy.'));
      }
    });
  }

  changeStatus(copy: BookCopy, newStatus: CopyStatus): void {
    if (newStatus === copy.copyStatus) return;
    this.error.set('');
    this.success.set('');
    this.copyService.updateCopy(copy.copyId, {
      bookId: copy.bookId,
      accessionNumber: copy.accessionNumber,
      shelfLocation: copy.shelfLocation,
      conditionNotes: copy.conditionNotes,
      copyStatus: newStatus
    }).subscribe({
      next: () => {
        this.success.set(`Copy ${copy.accessionNumber} updated to ${newStatus}.`);
        this.loadCopies();
      },
      error: (err) => this.error.set(extractApiError(err, 'Failed to update copy status.'))
    });
  }
}
