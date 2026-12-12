import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BookService } from '../../core/services/book.service';
import { extractApiError } from '../../core/services/api-error.util';
import { Book } from '../../core/models/library.models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [FormsModule, RouterLink, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Book Catalogue</h1>
        <p class="page-subtitle">Search titles, authors, ISBNs, and manage catalogue records</p>
      </div>
      <a routerLink="/books/new" class="btn btn-primary">+ Add Book</a>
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
        placeholder="Search by title, author, or ISBN..."
        [(ngModel)]="query"
        (keyup.enter)="loadBooks()"
      />
      <input
        type="text"
        class="form-control"
        style="max-width: 180px;"
        placeholder="Category filter..."
        [(ngModel)]="category"
        (keyup.enter)="loadBooks()"
      />
      <label style="display: flex; align-items: center; gap: 6px; font-size: 13px;">
        <input type="checkbox" [(ngModel)]="activeOnly" (change)="loadBooks()" />
        Active only
      </label>
      <button type="button" class="btn btn-secondary" (click)="loadBooks()">Search</button>
    </div>

    @if (loading()) {
      <div class="state-box">Loading books...</div>
    } @else if (books().length === 0) {
      <div class="state-box">
        <strong>No books found</strong>
        Try adjusting your search filters or add a new book to the catalogue.
      </div>
    } @else {
      <div class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>ISBN</th>
              <th>Title</th>
              <th>Author</th>
              <th>Category</th>
              <th>Copies (Avail / Total)</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (book of books(); track book.bookId) {
              <tr>
                <td>{{ book.isbn }}</td>
                <td><a [routerLink]="['/books', book.bookId]">{{ book.title }}</a></td>
                <td>{{ book.author }}</td>
                <td>{{ book.category || '—' }}</td>
                <td>{{ book.availableCopies }} / {{ book.totalCopies }}</td>
                <td>
                  <app-status-badge [status]="book.active ? 'ACTIVE' : 'INACTIVE'" />
                </td>
                <td class="actions-cell">
                  <a [routerLink]="['/books', book.bookId]" class="btn btn-secondary btn-sm">View</a>
                  <a [routerLink]="['/books', book.bookId, 'edit']" class="btn btn-secondary btn-sm">Edit</a>
                  @if (book.active) {
                    <button
                      type="button"
                      class="btn btn-danger btn-sm"
                      (click)="confirmDeactivate(book)"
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
      [open]="!!bookToDeactivate()"
      title="Deactivate Book"
      [message]="'Deactivate ' + (bookToDeactivate()?.title || '') + '? Historical loans and copies will be preserved.'"
      confirmLabel="Deactivate"
      (confirmed)="executeDeactivate()"
      (cancelled)="bookToDeactivate.set(null)"
    />
  `
})
export class BookListComponent implements OnInit {
  private readonly bookService = inject(BookService);

  books = signal<Book[]>([]);
  loading = signal(true);
  error = signal('');
  success = signal('');
  bookToDeactivate = signal<Book | null>(null);

  query = '';
  category = '';
  activeOnly = false;

  ngOnInit(): void {
    this.loadBooks();
  }

  loadBooks(): void {
    this.loading.set(true);
    this.error.set('');
    this.bookService.getBooks(this.query, this.category, this.activeOnly).subscribe({
      next: (data) => {
        this.books.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractApiError(err, 'Failed to load books.'));
        this.loading.set(false);
      }
    });
  }

  confirmDeactivate(book: Book): void {
    this.bookToDeactivate.set(book);
  }

  executeDeactivate(): void {
    const target = this.bookToDeactivate();
    if (!target) return;
    this.bookToDeactivate.set(null);
    this.bookService.deactivateBook(target.bookId).subscribe({
      next: () => {
        this.success.set(`Book "${target.title}" deactivated.`);
        this.loadBooks();
      },
      error: (err) => this.error.set(extractApiError(err, 'Failed to deactivate book.'))
    });
  }
}
