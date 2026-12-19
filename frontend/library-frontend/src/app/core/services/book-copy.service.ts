import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BookCopy, BookCopyRequest, CopyStatus } from '../models/library.models';

@Injectable({ providedIn: 'root' })
export class BookCopyService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/book-copies`;

  getCopies(bookId?: number, status?: CopyStatus | '', query?: string): Observable<BookCopy[]> {
    let params = new HttpParams();
    if (bookId !== undefined && bookId !== null) {
      params = params.set('bookId', String(bookId));
    }
    if (status) {
      params = params.set('status', status);
    }
    if (query?.trim()) {
      params = params.set('query', query.trim());
    }
    return this.http.get<BookCopy[]>(this.baseUrl, { params });
  }

  createCopy(payload: BookCopyRequest): Observable<BookCopy> {
    return this.http.post<BookCopy>(this.baseUrl, payload);
  }

  updateCopy(id: number, payload: BookCopyRequest): Observable<BookCopy> {
    return this.http.put<BookCopy>(`${this.baseUrl}/${id}`, payload);
  }

  deleteCopy(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
