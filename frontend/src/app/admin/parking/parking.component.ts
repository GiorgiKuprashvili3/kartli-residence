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

  save(p: ParkingSpot, body: { status?: Status; price?: number }) {
    this.api.updateParking(p.code, body).subscribe({
      next: (r) => { this.store.patchParking(r); this.flash(p.code, 'saved'); },
      error: () => this.flash(p.code, 'saveErr'),
    });
  }

  private flash(code: string, m: string) {
    this.msg.update((x) => ({ ...x, [code]: m }));
    setTimeout(() => this.msg.update((x) => { const { [code]: _, ...rest } = x; return rest; }), 2500);
  }
}
