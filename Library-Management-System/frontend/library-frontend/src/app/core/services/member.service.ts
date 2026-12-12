import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Loan, Member, MemberRequest, MemberStatus } from '../models/library.models';

@Injectable({ providedIn: 'root' })
export class MemberService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/members`;

  getMembers(query?: string, status?: MemberStatus | ''): Observable<Member[]> {
    let params = new HttpParams();
    if (query?.trim()) {
      params = params.set('query', query.trim());
    }
    if (status) {
      params = params.set('status', status);
    }
    return this.http.get<Member[]>(this.baseUrl, { params });
  }

  getMember(id: number): Observable<Member> {
    return this.http.get<Member>(`${this.baseUrl}/${id}`);
  }

  getMemberLoans(memberId: number): Observable<Loan[]> {
    return this.http.get<Loan[]>(`${this.baseUrl}/${memberId}/loans`);
  }

  createMember(payload: MemberRequest): Observable<Member> {
    return this.http.post<Member>(this.baseUrl, payload);
  }

  updateMember(id: number, payload: MemberRequest): Observable<Member> {
    return this.http.put<Member>(`${this.baseUrl}/${id}`, payload);
  }

  deactivateMember(id: number): Observable<Member> {
    return this.http.patch<Member>(`${this.baseUrl}/${id}/deactivate`, {});
  }
}
