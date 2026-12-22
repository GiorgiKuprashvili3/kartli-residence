import { Component, computed, inject, input, model, signal } from '@angular/core';
import { MoneyPipe, TPipe } from '../core/pipes';
import { StoreService } from '../core/store.service';

@Component({
  selector: 'app-payment-calc',
  standalone: true,
  imports: [TPipe, MoneyPipe],
  template: `
    <h3>{{ 'calc' | t }}</h3>
    <label>{{ 'down' | t }}: {{ down() }}%
      <input type="range" min="10" max="100" step="5" [value]="down()" (input)="down.set(+$any($event.target).value)" />
    </label>
    <div class="g2">
      <label>{{ 'months' | t }}
        <select [value]="months()" (change)="months.set(+$any($event.target).value)">
          <option value="0">{{ 'cash' | t }}</option>
          @for (m of monthOptions; track m) { <option [value]="m" [selected]="m === months()">{{ m }} {{ 'mo' | t }}</option> }
        </select>
      </label>
      <label>{{ 'parkAdd' | t }}
        <select (change)="parkingCode.set($any($event.target).value)">
          <option value="" [selected]="!parkingCode()">{{ 'noPark' | t }}</option>
          @for (p of spots(); track p.code) {
            <option [value]="p.code" [selected]="p.code === parkingCode()">{{ p.code }}, {{ p.type | t }}, {{ p.price | money }}</option>
          }
        </select>
      </label>
    </div>
    @let r = result();
    <div class="res">
      <div><span>{{ 'total' | t }}</span><b>{{ r.total | money }}</b></div>
      <div><span>{{ 'down' | t }}</span><b>{{ r.down | money }}</b></div>
      <div class="mo"><span>{{ (r.full ? 'cash' : 'monthly') | t }}</span><b>{{ r.full ? '—' : (r.monthly | money) }}</b></div>
    </div>
  `,
  styles: `
    .res { border-top: 1px solid var(--ink); font-variant-numeric: tabular-nums; }
    .res div { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; padding: 8px 0; border-bottom: 1px solid var(--ln); }
    .res b { white-space: nowrap; font-weight: 500; }
    .mo span { font-weight: 500; } .mo b { font-size: 26px; font-weight: 700; letter-spacing: -.01em; }
  `,
})
export class PaymentCalcComponent {
  readonly price = input.required<number>();
  /** Two-way: the chosen parking spot is shared with the request form. */
  readonly parkingCode = model('');
  readonly down = signal(30);
  readonly months = signal(24);
  readonly monthOptions = [12, 18, 24, 36];

  private readonly store = inject(StoreService);
  readonly spots = computed(() => this.store.parking().filter((p) => p.status === 'available' || p.code === this.parkingCode()));

  readonly result = computed(() => {
    const spot = this.store.parking().find((p) => p.code === this.parkingCode());
    const total = this.price() + (spot?.price ?? 0);
    const full = !this.months() || this.down() >= 100;
    const down = full ? total : (total * this.down()) / 100;
    return { total, down, full, monthly: full ? 0 : (total - down) / this.months() };
  });
}
