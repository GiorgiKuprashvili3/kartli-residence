import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ApiService } from '../core/api.service';
import { I18nService } from '../core/i18n.service';
import { Lead, LeadStatus } from '../core/models';
import { MoneyPipe, TPipe } from '../core/pipes';

@Component({
  selector: 'app-admin-leads',
  standalone: true,
  imports: [TPipe, MoneyPipe, DatePipe],
  template: `
    <div class="row bar">
      <div class="tabs">
        @for (s of filters; track s[0]) {
          <button type="button" class="chip" [attr.aria-pressed]="filter() === s[0]" (click)="setFilter(s[0])">{{ s[1] | t }}</button>
        }
      </div>
      <button class="btn gh" type="button" (click)="download()">{{ 'csv' | t }}</button>
    </div>
    @if (leads().length) {
      <table class="stack">
        <thead><tr><th>{{ 'date' | t }}</th><th>{{ 'name' | t }}</th><th>{{ 'phone' | t }}</th><th>{{ 'emailL' | t }}</th>
          <th>{{ 'unit' | t }}</th><th>{{ 'nPark' | t }}</th><th>{{ 'msg' | t }}</th><th>{{ 'fStatus' | t }}</th><th>{{ 'notes' | t }}</th></tr></thead>
        <tbody>
          @for (l of leads(); track l.id) {
            <tr>
              <td class="nw" [attr.data-l]="'date' | t">{{ l.createdAt | date: 'dd.MM.yyyy HH:mm' }}</td>
              <td [attr.data-l]="'name' | t">{{ l.name }}</td>
              <td class="nw" [attr.data-l]="'phone' | t"><a [href]="'tel:' + l.phone">{{ l.phone }}</a></td>
              <td [attr.data-l]="'emailL' | t">{{ l.email }}</td>
              <td [attr.data-l]="'unit' | t">@if (l.unit) { № {{ l.unit.code }} · {{ l.unit.price | money }} }</td>
              <td [attr.data-l]="'nPark' | t">{{ l.parking?.code }}</td>
              <td [attr.data-l]="'msg' | t">{{ l.message }}</td>
              <td [attr.data-l]="'fStatus' | t">
                <select (change)="update(l, { status: $any($event.target).value })">
                  @for (s of statuses; track s[0]) { <option [value]="s[0]" [selected]="s[0] === l.status">{{ s[1] | t }}</option> }
                </select>
              </td>
              <td [attr.data-l]="'notes' | t"><textarea rows="2" [value]="l.notes ?? ''" (blur)="saveNotes(l, $any($event.target).value)"></textarea></td>
            </tr>
          }
        </tbody>
      </table>
    } @else {
      <p class="mu">{{ 'noLeads' | t }}</p>
    }
  `,
  styles: `.bar { margin-bottom: 12px; } .tabs { display: flex; gap: 6px; overflow-x: auto; } textarea { min-width: 160px; }`,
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
