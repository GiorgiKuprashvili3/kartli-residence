import { Component, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { ParkingSpot, Status } from '../../core/models';
import { TPipe } from '../../core/pipes';
import { StoreService } from '../../core/store.service';
import { STATUSES } from '../../core/util';

@Component({
  selector: 'app-admin-parking',
  standalone: true,
  imports: [TPipe],
  templateUrl: './parking.component.html',
})
export class AdminParkingComponent {
  private readonly api = inject(ApiService);
  readonly store = inject(StoreService);
  readonly auth = inject(AuthService);
  readonly statuses = STATUSES;
  readonly msg = signal<Record<string, string>>({});

  savePrice(p: ParkingSpot, input: HTMLInputElement) {
    const price = input.valueAsNumber;
    if (!(price > 0)) {
      input.value = String(p.price);
      this.flash(p.code, 'priceErr');
      return;
    }
    this.save(p, { price }, () => (input.value = String(p.price)));
  }

  saveStatus(p: ParkingSpot, select: HTMLSelectElement) {
    this.save(p, { status: select.value as Status }, () => (select.value = p.status));
  }

  /** `undo` puts the old value back in the field when the server refuses the new one. */
  private save(p: ParkingSpot, body: { status?: Status; price?: number }, undo: () => void) {
    this.api.updateParking(p.code, body).subscribe({
      next: (r) => { this.store.patchParking(r); this.flash(p.code, 'saved'); },
      error: () => { undo(); this.flash(p.code, 'saveErr'); },
    });
  }

  private flash(code: string, m: string) {
    this.msg.update((x) => ({ ...x, [code]: m }));
    setTimeout(() => this.msg.update((x) => { const { [code]: _, ...rest } = x; return rest; }), 2500);
  }
}
