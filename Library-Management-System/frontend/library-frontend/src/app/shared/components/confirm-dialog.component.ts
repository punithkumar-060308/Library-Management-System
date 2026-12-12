import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
    @if (open()) {
      <div class="dialog-backdrop" role="dialog" aria-modal="true">
        <div class="dialog-card">
          <h3>{{ title() }}</h3>
          <p>{{ message() }}</p>
          <div class="dialog-actions">
            <button type="button" class="btn btn-secondary" (click)="cancelled.emit()">Cancel</button>
            <button type="button" class="btn btn-danger" (click)="confirmed.emit()">
              {{ confirmLabel() }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .dialog-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.5);
      display: grid;
      place-items: center;
      padding: 16px;
      z-index: 60;
    }

    .dialog-card {
      background: var(--bg-surface);
      border-radius: var(--radius-lg);
      padding: 20px;
      max-width: 420px;
      width: 100%;
      box-shadow: var(--shadow-md);
      border: 1px solid var(--border-color);
    }

    .dialog-card h3 {
      margin: 0 0 8px;
      font-size: 16px;
    }

    .dialog-card p {
      margin: 0 0 18px;
      color: var(--text-secondary);
      font-size: 13px;
    }

    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }
  `]
})
export class ConfirmDialogComponent {
  open = input<boolean>(false);
  title = input<string>('Confirm action');
  message = input<string>('Are you sure you want to proceed?');
  confirmLabel = input<string>('Confirm');
  confirmed = output<void>();
  cancelled = output<void>();
}
