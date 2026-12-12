import { Routes } from '@angular/router';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { BookListComponent } from './features/books/book-list.component';
import { BookDetailComponent } from './features/books/book-detail.component';
import { BookFormComponent } from './features/books/book-form.component';
import { InventoryListComponent } from './features/inventory/inventory-list.component';
import { MemberListComponent } from './features/members/member-list.component';
import { MemberFormComponent } from './features/members/member-form.component';
import { MemberProfileComponent } from './features/members/member-profile.component';
import { IssueBookComponent } from './features/loans/issue-book.component';
import { ReturnBookComponent } from './features/loans/return-book.component';
import { LoanHistoryComponent } from './features/loans/loan-history.component';
import { OverdueLoansComponent } from './features/loans/overdue-loans.component';
import { ReservationListComponent } from './features/reservations/reservation-list.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'books', component: BookListComponent },
  { path: 'books/new', component: BookFormComponent },
  { path: 'books/:id', component: BookDetailComponent },
  { path: 'books/:id/edit', component: BookFormComponent },
  { path: 'inventory', component: InventoryListComponent },
  { path: 'members', component: MemberListComponent },
  { path: 'members/new', component: MemberFormComponent },
  { path: 'members/:id', component: MemberProfileComponent },
  { path: 'members/:id/edit', component: MemberFormComponent },
  { path: 'loans/issue', component: IssueBookComponent },
  { path: 'loans/return', component: ReturnBookComponent },
  { path: 'loans/history', component: LoanHistoryComponent },
  { path: 'loans/overdue', component: OverdueLoansComponent },
  { path: 'reservations', component: ReservationListComponent },
  { path: '**', redirectTo: 'dashboard' }
];
