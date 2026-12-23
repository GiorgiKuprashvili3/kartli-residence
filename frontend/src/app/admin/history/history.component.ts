import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { HistoryEntry } from '../../core/models';
import { TPipe } from '../../core/pipes';

@Component({
  selector: 'app-admin-history',
  standalone: true,
  imports: [TPipe, DatePipe],
  templateUrl: './history.component.html',
})
export class AdminHistoryComponent {
  readonly failed = signal(false);
  readonly rows = toSignal(
    inject(ApiService).history().pipe(catchError(() => { this.failed.set(true); return of([] as HistoryEntry[]); })),
    { initialValue: [] as HistoryEntry[] },
  );
}
