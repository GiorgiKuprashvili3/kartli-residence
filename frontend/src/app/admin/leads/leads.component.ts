import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ApiService } from '../../core/api.service';
import { I18nService } from '../../core/i18n.service';
import { Lead, LeadStatus } from '../../core/models';
import { MoneyPipe, TPipe } from '../../core/pipes';

@Component({
  selector: 'app-admin-leads',
  standalone: true,
  imports: [TPipe, MoneyPipe, DatePipe],
  templateUrl: './leads.component.html',
  styleUrl: './leads.component.scss',
})
export class AdminLeadsComponent {
  private readonly api = inject(ApiService);
  readonly i18n = inject(I18nService);
  readonly leads = signal<Lead[]>([]);
  readonly error = signal<string | null>(null);
  readonly filter = signal<LeadStatus | ''>('');
  readonly statuses: [LeadStatus, string][] = [['new', 'newL'], ['contacted', 'contacted'], ['closed', 'closed']];
  readonly filters: [LeadStatus | '', string][] = [['', 'all'], ...this.statuses];

  constructor() {
    this.load();
  }

  setFilter(f: LeadStatus | '') {
    this.filter.set(f);
    this.load();
  }

  load() {
    this.api.leads(this.filter() || undefined).subscribe({
      next: (l) => { this.error.set(null); this.leads.set(l); },
      error: () => this.error.set('offline'),
    });
  }

  saveStatus(l: Lead, select: HTMLSelectElement) {
    this.update(l, { status: select.value as LeadStatus }, () => (select.value = l.status));
  }

  /** Failed notes stay in the box so nothing typed is lost; leaving the box again retries. */
  private update(l: Lead, body: { status?: LeadStatus; notes?: string }, undo?: () => void) {
    this.api.updateLead(l.id, body).subscribe({
      next: (r) => { this.error.set(null); this.leads.update((list) => list.map((x) => (x.id === r.id ? r : x))); },
      error: () => { undo?.(); this.error.set('saveErr'); },
    });
  }

  saveNotes(l: Lead, notes: string) {
    if (notes !== (l.notes ?? '')) this.update(l, { notes });
  }

  download() {
    this.api.leadsCsv().subscribe({
      error: () => this.error.set('offline'),
      next: (blob) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      },
    });
  }
}
