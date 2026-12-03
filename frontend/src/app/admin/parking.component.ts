import { Component, inject, signal } from '@angular/core';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { ParkingSpot, Status } from '../core/models';
import { TPipe } from '../core/pipes';
import { StoreService } from '../core/store.service';
import { STATUSES } from '../core/util';

@Component({
  selector: 'app-admin-parking',
  standalone: true,
  imports: [TPipe],
  template: `
    <div class="scroll">
      <table>
        <thead><tr><th>{{ 'spot' | t }}</th><th>{{ 'type' | t }}</th><th>{{ 'price' | t }}, $</th><th>{{ 'fStatus' | t }}</th><th></th></tr></thead>
        <tbody>
          @for (p of store.parking(); track p.code) {
            <tr>
              <td>{{ p.code }}</td><td>{{ p.type | t }}</td>
              <td><input type="number" min="0" step="500" [value]="p.price" [disabled]="!auth.isAdmin()" style="width: 120px"
                (change)="save(p, { price: +$any($event.target).value })" /></td>
              <td><select style="width: 150px" (change)="save(p, { status: $any($event.target).value })">
                @for (s of statuses; track s) { <option [value]="s" [selected]="s === p.status">{{ s | t }}</option> }</select></td>
              <td class="sm nw">@if (msg()[p.code]; as m) { <span [class.err]="m === 'saveErr'">{{ m | t }}</span> }</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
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
