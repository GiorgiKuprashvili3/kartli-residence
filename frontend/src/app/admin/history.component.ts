import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { ApiService } from '../core/api.service';
import { HistoryEntry } from '../core/models';
import { TPipe } from '../core/pipes';

@Component({
  selector: 'app-admin-history',
  standalone: true,
  imports: [TPipe, DatePipe],
  template: `
    @if (rows().length) {
      <table class="stack">
        <thead><tr><th>{{ 'date' | t }}</th><th>{{ 'unit' | t }}</th><th>{{ 'change' | t }}</th><th>{{ 'user' | t }}</th></tr></thead>
        <tbody>
          @for (h of rows(); track h.id) {
            <tr>
              <td class="nw" [attr.data-l]="'date' | t">{{ h.createdAt | date: 'dd.MM.yyyy HH:mm' }}</td>
              <td [attr.data-l]="'unit' | t">{{ h.entity }} {{ h.code }}</td>
              <td [attr.data-l]="'change' | t">{{ h.field }}: {{ h.oldValue ?? '—' }} → {{ h.newValue ?? '—' }}</td>
              <td [attr.data-l]="'user' | t">{{ h.userEmail }}</td>
            </tr>
          }
        </tbody>
      </table>
    } @else {
      <p class="mu">{{ 'noLog' | t }}</p>
    }
  `,
})
export class AdminHistoryComponent {
  readonly rows = toSignal(inject(ApiService).history(), { initialValue: [] as HistoryEntry[] });
}
