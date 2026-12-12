import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Book, BookRequest } from '../models/library.models';

@Injectable({ providedIn: 'root' })
export class BookService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/books`;

  getBooks(query?: string, category?: string, activeOnly = false): Observable<Book[]> {
    let params = new HttpParams().set('activeOnly', String(activeOnly));
    if (query?.trim()) {
      params = params.set('query', query.trim());
    }
    if (category?.trim()) {
      params = params.set('category', category.trim());
    }
    return this.http.get<Book[]>(this.baseUrl, { params });
  }

  getBook(id: number): Observable<Book> {
    return this.http.get<Book>(`${this.baseUrl}/${id}`);
  }

  createBook(payload: BookRequest): Observable<Book> {
    return this.http.post<Book>(this.baseUrl, payload);
  }

  updateBook(id: number, payload: BookRequest): Observable<Book> {
    return this.http.put<Book>(`${this.baseUrl}/${id}`, payload);
  }

  deactivateBook(id: number): Observable<Book> {
    return this.http.patch<Book>(`${this.baseUrl}/${id}/deactivate`, {});
  }

  deleteBook(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
