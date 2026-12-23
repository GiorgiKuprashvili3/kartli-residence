import { Component, computed, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Status, Unit } from '../../core/models';
import { TPipe } from '../../core/pipes';
import { StoreService } from '../../core/store.service';
import { STATUSES, typeKey } from '../../core/util';

@Component({
  selector: 'app-admin-units',
  standalone: true,
  imports: [TPipe],
  templateUrl: './units.component.html',
  styleUrl: './units.component.scss',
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

  savePrice(u: Unit, input: HTMLInputElement) {
    const price = input.valueAsNumber;
    if (!(price > 0)) {
      input.value = String(u.price);
      this.flash(u.code, 'priceErr');
      return;
    }
    this.save(u, { price }, () => (input.value = String(u.price)));
  }

  saveStatus(u: Unit, select: HTMLSelectElement) {
    this.save(u, { status: select.value as Status }, () => (select.value = u.status));
  }

  /** `undo` puts the old value back in the field when the server refuses the new one. */
  private save(u: Unit, body: { status?: Status; price?: number }, undo: () => void) {
    this.api.updateUnit(u.code, body).subscribe({
      next: (r) => { this.store.patchUnit({ code: r.code, status: r.status, price: r.price }); this.flash(u.code, 'saved'); },
      error: () => { undo(); this.flash(u.code, 'saveErr'); },
    });
  }

  private flash(code: string, m: string) {
    this.msg.update((x) => ({ ...x, [code]: m }));
    setTimeout(() => this.msg.update((x) => { const { [code]: _, ...rest } = x; return rest; }), 2500);
  }
}
