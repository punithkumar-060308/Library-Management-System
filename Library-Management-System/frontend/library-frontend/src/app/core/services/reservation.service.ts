import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Reservation, ReservationRequest, ReservationStatus } from '../models/library.models';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/reservations`;

  getReservations(status?: ReservationStatus | '', bookId?: number, memberId?: number): Observable<Reservation[]> {
    let params = new HttpParams();
    if (status) {
      params = params.set('status', status);
    }
    if (bookId !== undefined && bookId !== null) {
      params = params.set('bookId', String(bookId));
    }
    if (memberId !== undefined && memberId !== null) {
      params = params.set('memberId', String(memberId));
    }
    return this.http.get<Reservation[]>(this.baseUrl, { params });
  }

  createReservation(payload: ReservationRequest): Observable<Reservation> {
    return this.http.post<Reservation>(this.baseUrl, payload);
  }

  cancelReservation(reservationId: number): Observable<Reservation> {
    return this.http.post<Reservation>(`${this.baseUrl}/${reservationId}/cancel`, {});
  }
}
