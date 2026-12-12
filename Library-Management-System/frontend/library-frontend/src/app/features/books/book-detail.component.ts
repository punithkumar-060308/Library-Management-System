import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BookService } from '../../core/services/book.service';
import { BookCopyService } from '../../core/services/book-copy.service';
import { extractApiError } from '../../core/services/api-error.util';
import { Book, BookCopy } from '../../core/models/library.models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-book-detail',
  standalone: true,
  imports: [RouterLink, StatusBadgeComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ book()?.title || 'Book Details' }}</h1>
        <p class="page-subtitle">Catalogue metadata and physical copy inventory</p>
      </div>
      <div style="display: flex; gap: 8px;">
        <a routerLink="/books" class="btn btn-secondary">Back to Catalogue</a>
        @if (book()) {
          <a [routerLink]="['/books', book()!.bookId, 'edit']" class="btn btn-primary">Edit Book</a>
        }
      </div>
    </div>

    @if (error()) {
      <div class="alert alert-error">{{ error() }}</div>
    }

    @if (loading()) {
      <div class="state-box">Loading book details...</div>
    } @else if (book()) {
      <div class="card" style="margin-bottom: 20px;">
        <div class="detail-grid">
          <div><strong>ISBN:</strong> {{ book()!.isbn }}</div>
          <div><strong>Author:</strong> {{ book()!.author }}</div>
          <div><strong>Publisher:</strong> {{ book()!.publisher || '—' }}</div>
          <div><strong>Category:</strong> {{ book()!.category || '—' }}</div>
          <div><strong>Publication Year:</strong> {{ book()!.publicationYear || '—' }}</div>
          <div><strong>Availability:</strong> {{ book()!.availableCopies }} / {{ book()!.totalCopies }} available</div>
          <div>
            <strong>Status:</strong>
            <app-status-badge [status]="book()!.active ? 'ACTIVE' : 'INACTIVE'" />
          </div>
        </div>
      </div>

      <div class="card">
        <div class="page-header" style="margin-bottom: 12px;">
          <h2 style="font-size: 16px; margin: 0;">Physical Copies</h2>
          <a routerLink="/inventory" class="btn btn-secondary btn-sm">Manage Inventory</a>
        </div>

        @if (copies().length === 0) {
          <div class="state-box">No physical copies registered for this book.</div>
        } @else {
          <div class="table-wrapper">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Accession #</th>
                  <th>Shelf Location</th>
                  <th>Status</th>
                  <th>Condition Notes</th>
                </tr>
              </thead>
              <tbody>
                @for (copy of copies(); track copy.copyId) {
                  <tr>
                    <td>{{ copy.accessionNumber }}</td>
                    <td>{{ copy.shelfLocation || '—' }}</td>
                    <td><app-status-badge [status]="copy.copyStatus" /></td>
                    <td>{{ copy.conditionNotes || '—' }}</td>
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
export class BookDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly bookService = inject(BookService);
  private readonly copyService = inject(BookCopyService);

  book = signal<Book | null>(null);
  copies = signal<BookCopy[]>([]);
  loading = signal(true);
  error = signal('');

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.error.set('Invalid book ID.');
      this.loading.set(false);
      return;
    }

    this.bookService.getBook(id).subscribe({
      next: (data) => {
        this.book.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractApiError(err, 'Failed to load book details.'));
        this.loading.set(false);
      }
    });

    this.copyService.getCopies(id).subscribe({
      next: (data) => this.copies.set(data),
      error: () => {}
    });
  }
}
