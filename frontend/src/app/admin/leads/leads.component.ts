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
    this.api.leads(this.filter() || undefined).subscribe((l) => this.leads.set(l));
  }

  update(l: Lead, body: { status?: LeadStatus; notes?: string }) {
    this.api.updateLead(l.id, body).subscribe((r) => this.leads.update((list) => list.map((x) => (x.id === r.id ? r : x))));
  }

  saveNotes(l: Lead, notes: string) {
    if (notes !== (l.notes ?? '')) this.update(l, { notes });
  }

  download() {
    this.api.leadsCsv().subscribe((blob) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
  }
}
