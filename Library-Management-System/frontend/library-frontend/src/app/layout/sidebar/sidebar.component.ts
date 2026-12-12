import { Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

interface NavItem {
  label: string;
  route: string;
  exact?: boolean;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar" [class.open]="mobileOpen()">
      <div class="sidebar-brand">
        <div class="brand-mark">L</div>
        <div>
          <div class="brand-title">Lexis Library</div>
          <div class="brand-subtitle">Catalog & Lending</div>
        </div>
      </div>

      <nav class="sidebar-nav" aria-label="Primary Navigation">
        @for (item of navItems; track item.route) {
          <a
            [routerLink]="item.route"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: !!item.exact }"
            (click)="navigate.emit()"
            class="nav-link"
          >
            {{ item.label }}
          </a>
        }
      </nav>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 248px;
      background: var(--bg-sidebar);
      color: var(--text-inverse);
      display: flex;
      flex-direction: column;
      height: 100%;
      flex-shrink: 0;
    }

    .sidebar-brand {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px 18px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }

    .brand-mark {
      width: 34px;
      height: 34px;
      border-radius: 8px;
      background: var(--accent);
      color: #fff;
      font-weight: 700;
      display: grid;
      place-items: center;
      font-size: 16px;
    }

    .brand-title {
      font-weight: 600;
      font-size: 15px;
    }

    .brand-subtitle {
      font-size: 11px;
      color: #94a3b8;
    }

    .sidebar-nav {
      padding: 14px 12px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      overflow-y: auto;
    }

    .nav-link {
      display: block;
      padding: 9px 12px;
      border-radius: 8px;
      color: #cbd5e1;
      font-size: 13px;
      font-weight: 500;
      text-decoration: none;
      transition: background-color 0.15s ease, color 0.15s ease;
    }

    .nav-link:hover {
      background: var(--bg-sidebar-hover);
      color: #ffffff;
      text-decoration: none;
    }

    .nav-link.active {
      background: var(--accent);
      color: #ffffff;
    }

    @media (max-width: 900px) {
      .sidebar {
        position: fixed;
        top: 0;
        left: 0;
        bottom: 0;
        z-index: 40;
        transform: translateX(-100%);
        transition: transform 0.2s ease;
      }

      .sidebar.open {
        transform: translateX(0);
      }
    }
  `]
})
export class SidebarComponent {
  mobileOpen = input<boolean>(false);
  navigate = output<void>();

  readonly navItems: NavItem[] = [
    { label: 'Dashboard', route: '/dashboard', exact: true },
    { label: 'Book Catalogue', route: '/books' },
    { label: 'Book-Copy Inventory', route: '/inventory' },
    { label: 'Members', route: '/members' },
    { label: 'Issue Book', route: '/loans/issue' },
    { label: 'Return Book', route: '/loans/return' },
    { label: 'Loan History', route: '/loans/history' },
    { label: 'Overdue Loans', route: '/loans/overdue' },
    { label: 'Reservations', route: '/reservations' }
  ];
}
