import { HttpErrorResponse } from '@angular/common/http';

export function extractApiError(err: unknown, fallback = 'Operation failed. Please try again.'): string {
  if (err instanceof HttpErrorResponse) {
    const body = err.error;
    if (body && typeof body === 'object') {
      if (body.fieldErrors && typeof body.fieldErrors === 'object') {
        const details = Object.entries(body.fieldErrors)
          .map(([field, msg]) => `${field}: ${msg}`)
          .join('; ');
        if (details) {
          return details;
        }
      }
      if (typeof body.message === 'string' && body.message.trim()) {
        return body.message;
      }
    }
    if (err.status === 0) {
      return 'Cannot reach the backend server (http://localhost:8080). Verify Spring Boot is running.';
    }
  }
  return fallback;
}
