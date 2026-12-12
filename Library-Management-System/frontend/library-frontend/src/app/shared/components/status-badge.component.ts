import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `<span class="badge" [class]="badgeClass()">{{ label() || status() }}</span>`
})
export class StatusBadgeComponent {
  status = input.required<string>();
  label = input<string>('');

  badgeClass = computed(() => {
    const value = (this.status() || '').toUpperCase();
    switch (value) {
      case 'ACTIVE':
      case 'AVAILABLE':
      case 'RETURNED':
      case 'FULFILLED':
        return 'badge badge-success';
      case 'ISSUED':
      case 'MAINTENANCE':
        return 'badge badge-info';
      case 'SUSPENDED':
      case 'EXPIRED':
        return 'badge badge-warning';
      case 'OVERDUE':
      case 'LOST':
      case 'CANCELLED':
      case 'INACTIVE':
      case 'RETIRED':
        return 'badge badge-danger';
      default:
        return 'badge badge-neutral';
    }
  });
}
