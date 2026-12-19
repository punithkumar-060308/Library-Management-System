import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { IssueLoanRequest, Loan, LoanStatus, ReturnLoanRequest } from '../models/library.models';

@Injectable({ providedIn: 'root' })
export class LoanService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/loans`;

  getLoans(status?: LoanStatus | '', memberId?: number, copyId?: number): Observable<Loan[]> {
    let params = new HttpParams();
    if (status) {
      params = params.set('status', status);
    }
    if (memberId !== undefined && memberId !== null) {
      params = params.set('memberId', String(memberId));
    }
    if (copyId !== undefined && copyId !== null) {
      params = params.set('copyId', String(copyId));
    }
    return this.http.get<Loan[]>(this.baseUrl, { params });
  }

  getOverdueLoans(): Observable<Loan[]> {
    return this.http.get<Loan[]>(`${this.baseUrl}/overdue`);
  }

  issueLoan(payload: IssueLoanRequest): Observable<Loan> {
    return this.http.post<Loan>(`${this.baseUrl}/issue`, payload);
  }

  returnLoan(loanId: number, payload?: ReturnLoanRequest): Observable<Loan> {
    return this.http.post<Loan>(`${this.baseUrl}/${loanId}/return`, payload ?? {});
  }
}
