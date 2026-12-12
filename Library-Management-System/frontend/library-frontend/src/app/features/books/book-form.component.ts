import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BookService } from '../../core/services/book.service';
import { extractApiError } from '../../core/services/api-error.util';

@Component({
  selector: 'app-book-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ isEdit() ? 'Edit Book' : 'Add New Book' }}</h1>
        <p class="page-subtitle">Enter bibliographic details for the library catalogue</p>
      </div>
      <a routerLink="/books" class="btn btn-secondary">Back to Catalogue</a>
    </div>

    @if (error()) {
      <div class="alert alert-error">{{ error() }}</div>
    }

    <div class="card">
      <form [formGroup]="form" (ngSubmit)="submit()">
        <div class="form-grid">
          <div class="form-field">
            <label for="isbn">ISBN *</label>
            <input id="isbn" class="form-control" formControlName="isbn" placeholder="e.g. 978-0132350884" />
            @if (form.controls.isbn.touched && form.controls.isbn.invalid) {
              <span class="field-error">ISBN is required (max 20 characters).</span>
            }
          </div>

          <div class="form-field">
            <label for="title">Title *</label>
            <input id="title" class="form-control" formControlName="title" placeholder="Book title" />
            @if (form.controls.title.touched && form.controls.title.invalid) {
              <span class="field-error">Title is required.</span>
            }
          </div>

          <div class="form-field">
            <label for="author">Author *</label>
            <input id="author" class="form-control" formControlName="author" placeholder="Author name(s)" />
            @if (form.controls.author.touched && form.controls.author.invalid) {
              <span class="field-error">Author is required.</span>
            }
          </div>

          <div class="form-field">
            <label for="publisher">Publisher</label>
            <input id="publisher" class="form-control" formControlName="publisher" placeholder="Publisher" />
          </div>

          <div class="form-field">
            <label for="category">Category</label>
            <input id="category" class="form-control" formControlName="category" placeholder="e.g. Software Engineering" />
          </div>

          <div class="form-field">
            <label for="publicationYear">Publication Year</label>
            <input id="publicationYear" type="number" class="form-control" formControlName="publicationYear" />
          </div>
        </div>

        <div style="margin-top: 20px; display: flex; gap: 10px;">
          <button type="submit" class="btn btn-primary" [disabled]="saving()">
            {{ saving() ? 'Saving...' : (isEdit() ? 'Update Book' : 'Create Book') }}
          </button>
          <a routerLink="/books" class="btn btn-secondary">Cancel</a>
        </div>
      </form>
    </div>
  `
})
export class BookFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly bookService = inject(BookService);

  bookId = signal<number | null>(null);
  isEdit = signal(false);
  saving = signal(false);
  error = signal('');

  form = this.fb.nonNullable.group({
    isbn: ['', [Validators.required, Validators.maxLength(20)]],
    title: ['', [Validators.required, Validators.maxLength(255)]],
    author: ['', [Validators.required, Validators.maxLength(255)]],
    publisher: [''],
    category: [''],
    publicationYear: [null as number | null, [Validators.min(1000), Validators.max(2100)]],
    active: [true]
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      this.bookId.set(id);
      this.isEdit.set(true);
      this.bookService.getBook(id).subscribe({
        next: (book) => this.form.patchValue({
          isbn: book.isbn,
          title: book.title,
          author: book.author,
          publisher: book.publisher ?? '',
          category: book.category ?? '',
          publicationYear: book.publicationYear ?? null,
          active: book.active
        }),
        error: (err) => this.error.set(extractApiError(err, 'Failed to load book.'))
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
    const payload = this.form.getRawValue();

    const obs = this.isEdit() && this.bookId()
      ? this.bookService.updateBook(this.bookId()!, payload)
      : this.bookService.createBook(payload);

    obs.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.router.navigate(['/books', saved.bookId]);
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(extractApiError(err, 'Failed to save book.'));
      }
    });
  }
}
