import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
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
  readonly rows = toSignal(inject(ApiService).history(), { initialValue: [] as HistoryEntry[] });
}
