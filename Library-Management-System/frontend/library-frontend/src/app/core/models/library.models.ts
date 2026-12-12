export type MemberStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
export type CopyStatus = 'AVAILABLE' | 'ISSUED' | 'MAINTENANCE' | 'LOST' | 'RETIRED';
export type LoanStatus = 'ACTIVE' | 'RETURNED' | 'OVERDUE';
export type ReservationStatus = 'ACTIVE' | 'FULFILLED' | 'CANCELLED' | 'EXPIRED';

export interface Book {
  bookId: number;
  isbn: string;
  title: string;
  author: string;
  publisher?: string;
  category?: string;
  publicationYear?: number;
  active: boolean;
  totalCopies: number;
  availableCopies: number;
}

export interface BookRequest {
  isbn: string;
  title: string;
  author: string;
  publisher?: string;
  category?: string;
  publicationYear?: number | null;
  active?: boolean;
}

export interface Member {
  memberId: number;
  membershipNumber: string;
  fullName: string;
  email: string;
  phone?: string;
  joinDate: string;
  memberStatus: MemberStatus;
}

export interface MemberRequest {
  membershipNumber?: string;
  fullName: string;
  email: string;
  phone?: string;
  joinDate?: string;
  memberStatus?: MemberStatus;
}

export interface BookCopy {
  copyId: number;
  bookId: number;
  bookTitle: string;
  bookIsbn: string;
  accessionNumber: string;
  shelfLocation?: string;
  copyStatus: CopyStatus;
  conditionNotes?: string;
}

export interface BookCopyRequest {
  bookId: number;
  accessionNumber: string;
  shelfLocation?: string;
  copyStatus?: CopyStatus;
  conditionNotes?: string;
}

export interface Loan {
  loanId: number;
  loanNumber: string;
  copyId: number;
  accessionNumber: string;
  bookId: number;
  bookTitle: string;
  memberId: number;
  membershipNumber: string;
  memberName: string;
  issueDate: string;
  dueDate: string;
  returnDate?: string | null;
  loanStatus: LoanStatus;
  overdue: boolean;
}

export interface IssueLoanRequest {
  copyId: number;
  memberId: number;
  issueDate?: string;
  dueDate?: string;
}

export interface ReturnLoanRequest {
  returnDate?: string;
  conditionNotes?: string;
}

export interface Reservation {
  reservationId: number;
  bookId: number;
  bookTitle: string;
  bookIsbn: string;
  memberId: number;
  membershipNumber: string;
  memberName: string;
  reservationDate: string;
  expiryDate: string;
  reservationStatus: ReservationStatus;
}

export interface ReservationRequest {
  bookId: number;
  memberId: number;
  reservationDate?: string;
  expiryDate?: string;
}

export interface DashboardSummary {
  totalTitles: number;
  totalCopies: number;
  availableCopies: number;
  activeLoans: number;
  overdueLoans: number;
  activeMembers: number;
  activeReservations: number;
}
