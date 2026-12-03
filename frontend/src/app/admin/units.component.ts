import { Component, computed, inject, signal } from '@angular/core';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { Status, Unit } from '../core/models';
import { TPipe } from '../core/pipes';
import { StoreService } from '../core/store.service';
import { STATUSES, typeKey } from '../core/util';

@Component({
  selector: 'app-admin-units',
  standalone: true,
  imports: [TPipe],
  template: `
    <div class="g2 filters">
      <label>{{ 'fFloor' | t }}
        <select (change)="floor.set($any($event.target).value)"><option value="">{{ 'all' | t }}</option>
          @for (f of floors; track f) { <option [value]="f">{{ f }}</option> }</select></label>
      <label>{{ 'fStatus' | t }}
        <select (change)="status.set($any($event.target).value)"><option value="">{{ 'all' | t }}</option>
          @for (s of statuses; track s) { <option [value]="s">{{ s | t }}</option> }</select></label>
    </div>
    <p class="sm mu">{{ 'priceNote' | t }} {{ 'salesNote' | t }}</p>
    <div class="scroll">
      <table>
        <thead><tr><th>№</th><th>{{ 'floor' | t }}</th><th>{{ 'type' | t }}</th><th class="n">m²</th><th>{{ 'price' | t }}, $</th><th>{{ 'fStatus' | t }}</th><th></th></tr></thead>
        <tbody>
          @for (u of list(); track u.code) {
            <tr>
              <td>{{ u.code }}</td><td>{{ u.floor }}</td><td class="nw">{{ type(u) | t }}</td><td class="n">{{ u.area }}</td>
              <td><input type="number" min="0" step="1000" [value]="u.price" [disabled]="!auth.isAdmin()" style="width: 130px"
                (change)="save(u, { price: +$any($event.target).value })" /></td>
              <td><select style="width: 150px" (change)="save(u, { status: $any($event.target).value })">
                @for (s of statuses; track s) { <option [value]="s" [selected]="s === u.status">{{ s | t }}</option> }</select></td>
              <td class="sm nw">@if (msg()[u.code]; as m) { <span [class.err]="m === 'saveErr'">{{ m | t }}</span> }</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: `.filters { max-width: 460px; }`,
})
export class AdminUnitsComponent {
  private readonly api = inject(ApiService);
  private readonly store = inject(StoreService);
  readonly auth = inject(AuthService);
  readonly floors = Array.from({ length: 16 }, (_, i) => i + 1);
  readonly statuses = STATUSES;
  readonly floor = signal('');
  readonly status = signal('');
  readonly msg = signal<Record<string, string>>({});
  readonly list = computed(() =>
    this.store.units()
      .filter((u) => (!this.floor() || u.floor === +this.floor()) && (!this.status() || u.status === this.status()))
      .sort((a, b) => a.floor - b.floor || +a.code - +b.code),
  );

  type(u: Unit) { return typeKey(u); }

  save(u: Unit, body: { status?: Status; price?: number }) {
    this.api.updateUnit(u.code, body).subscribe({
      next: (r) => { this.store.patchUnit({ code: r.code, status: r.status, price: r.price }); this.flash(u.code, 'saved'); },
      error: () => this.flash(u.code, 'saveErr'),
    });
  }

  private flash(code: string, m: string) {
    this.msg.update((x) => ({ ...x, [code]: m }));
    setTimeout(() => this.msg.update((x) => { const { [code]: _, ...rest } = x; return rest; }), 2500);
  }
}
