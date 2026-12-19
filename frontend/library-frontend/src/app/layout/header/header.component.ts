import { Component, output } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="top-header">
      <div class="header-left">
        <button
          type="button"
          class="menu-btn"
          aria-label="Toggle navigation menu"
          (click)="toggleSidebar.emit()"
        >
          ☰
        </button>
        <span class="header-title">Library Administration</span>
      </div>
      <div class="header-actions">
        <a routerLink="/loans/issue" class="btn btn-primary btn-sm">Issue Book</a>
        <a routerLink="/books/new" class="btn btn-secondary btn-sm">Add Book</a>
      </div>
    </header>
  `,
  styles: [`
    .top-header {
      height: 58px;
      background: var(--bg-surface);
      border-bottom: 1px solid var(--border-color);
      padding: 0 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-shrink: 0;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .header-title {
      font-weight: 600;
      font-size: 14px;
      color: var(--text-primary);
    }

    .header-actions {
      display: flex;
      gap: 8px;
    }

    .menu-btn {
      display: none;
      background: var(--bg-muted);
      border: 1px solid var(--border-color);
      border-radius: 6px;
      padding: 4px 10px;
      font-size: 16px;
      cursor: pointer;
    }

    @media (max-width: 900px) {
      .top-header {
        padding: 0 16px;
      }
      .menu-btn {
        display: inline-flex;
      }
    }
  `]
})
export class HeaderComponent {
  toggleSidebar = output<void>();
}
